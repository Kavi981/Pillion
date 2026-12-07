package com.pillion.module.admin;

import com.pillion.common.ApiResponse;
import com.pillion.common.AppException;
import com.pillion.common.DtoMapper;
import com.pillion.module.booking.Booking;
import com.pillion.module.booking.BookingRepository;
import com.pillion.module.booking.BookingStatus;
import com.pillion.module.notification.NotificationService;
import com.pillion.module.notification.NotificationType;
import com.pillion.module.ride.Ride;
import com.pillion.module.ride.RideRepository;
import com.pillion.module.ride.RideStatus;
import com.pillion.module.user.User;
import com.pillion.module.user.UserRepository;
import com.pillion.module.user.UserRole;
import com.pillion.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private static final String ADMIN_PASSCODE_KEY = "admin_passcode_hash";

    private final UserRepository userRepository;
    private final RideRepository rideRepository;
    private final BookingRepository bookingRepository;
    private final PlatformSettingRepository settingRepository;
    private final NotificationService notificationService;
    private final PasswordEncoder passwordEncoder;
    private final String envAdminPasscode;

    public AdminController(
            UserRepository userRepository,
            RideRepository rideRepository,
            BookingRepository bookingRepository,
            PlatformSettingRepository settingRepository,
            NotificationService notificationService,
            PasswordEncoder passwordEncoder,
            @Value("${pillion.admin.passcode:}") String envAdminPasscode
    ) {
        this.userRepository = userRepository;
        this.rideRepository = rideRepository;
        this.bookingRepository = bookingRepository;
        this.settingRepository = settingRepository;
        this.notificationService = notificationService;
        this.passwordEncoder = passwordEncoder;
        this.envAdminPasscode = envAdminPasscode != null ? envAdminPasscode.trim() : "";
    }

    public record ClaimAdminRequest(String passcode) {}
    public record SuspendUserRequest(Boolean isSuspended) {}

    @GetMapping("/claim-status")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> claimStatus(@AuthenticationPrincipal UserPrincipal principal) {
        boolean envConfigured = !envAdminPasscode.isEmpty();
        boolean claimed = envConfigured || settingRepository.existsById(ADMIN_PASSCODE_KEY);
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "isAdmin", principal.getRole() == UserRole.ADMIN,
                "envPasscodeConfigured", envConfigured,
                "adminClaimed", claimed
        )));
    }

    @PostMapping("/claim")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> claim(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody ClaimAdminRequest request
    ) {
        String passcode = request != null && request.passcode() != null ? request.passcode().trim() : "";
        if (passcode.length() < 8) {
            throw new AppException(HttpStatus.BAD_REQUEST, "Admin passcode must be at least 8 characters.", "WEAK_PASSCODE");
        }

        if (!envAdminPasscode.isEmpty()) {
            if (!passcode.equals(envAdminPasscode)) {
                throw new AppException(HttpStatus.FORBIDDEN, "Invalid administrator passcode.", "INVALID_PASSCODE");
            }
        } else {
            Optional<PlatformSetting> existing = settingRepository.findById(ADMIN_PASSCODE_KEY);
            if (existing.isEmpty()) {
                settingRepository.save(new PlatformSetting(ADMIN_PASSCODE_KEY, passwordEncoder.encode(passcode)));
            } else if (!passwordEncoder.matches(passcode, existing.get().getValue())) {
                throw new AppException(HttpStatus.FORBIDDEN, "Invalid administrator passcode.", "INVALID_PASSCODE");
            }
        }

        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found.", "USER_NOT_FOUND"));
        user.setRole(UserRole.ADMIN);
        User saved = userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok(Map.of("user", DtoMapper.toUserDto(saved)), "Administrator access granted."));
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        List<User> allUsers = userRepository.findAllByOrderByCreatedAtDesc();
        List<Ride> allRides = rideRepository.findAllByOrderByCreatedAtDesc();
        List<Booking> allBookings = bookingRepository.findAllByOrderByCreatedAtDesc();

        int totalRides = allRides.size();
        long averageFare = totalRides > 0
                ? Math.round(allRides.stream().mapToInt(Ride::getPricePerSeat).average().orElse(0.0))
                : 0;

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", allUsers.size());
        stats.put("totalDrivers", allUsers.stream().filter(u -> u.getRole() == UserRole.DRIVER || u.getRole() == UserRole.ADMIN).count());
        stats.put("suspendedUsers", allUsers.stream().filter(User::isSuspended).count());
        stats.put("totalRides", totalRides);
        stats.put("activeRides", allRides.stream().filter(r -> r.getStatus() == RideStatus.ACTIVE).count());
        stats.put("completedRides", allRides.stream().filter(r -> r.getStatus() == RideStatus.COMPLETED).count());
        stats.put("totalBookings", allBookings.size());
        stats.put("acceptedBookings", allBookings.stream().filter(b -> b.getStatus() == BookingStatus.ACCEPTED).count());
        stats.put("pendingBookings", allBookings.stream().filter(b -> b.getStatus() == BookingStatus.PENDING).count());
        stats.put("averageFare", averageFare);

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "stats", stats,
                "recentUsers", allUsers.stream().limit(6).map(DtoMapper::toUserDto).toList(),
                "recentRides", allRides.stream().limit(6).map(r -> DtoMapper.toRideDto(r, false, null, null)).toList(),
                "recentBookings", allBookings.stream().limit(6).map(b -> DtoMapper.toBookingDto(
                        b,
                        null,
                        DtoMapper.toPublicUserDto(b.getPassenger(), true, true),
                        DtoMapper.toRideDto(b.getRide(), false, null, null)
                )).toList()
        )));
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> users() {
        var list = userRepository.findAllByOrderByCreatedAtDesc().stream().map(DtoMapper::toUserDto).toList();
        return ResponseEntity.ok(ApiResponse.ok(Map.of("users", list)));
    }

    @PatchMapping("/users/{id}/suspend")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> suspendUser(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) SuspendUserRequest request
    ) {
        if (id.equals(principal.getId())) {
            throw new AppException(HttpStatus.BAD_REQUEST, "You cannot suspend your own administrator account.", "SELF_SUSPEND");
        }
        User target = userRepository.findById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "User not found.", "USER_NOT_FOUND"));

        boolean nextSuspended = (request != null && request.isSuspended() != null)
                ? request.isSuspended()
                : !target.isSuspended();
        target.setSuspended(nextSuspended);
        User saved = userRepository.save(target);

        return ResponseEntity.ok(ApiResponse.ok(
                Map.of("user", DtoMapper.toUserDto(saved)),
                nextSuspended ? "User account suspended." : "User account reinstated."
        ));
    }

    @GetMapping("/rides")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> rides() {
        var list = rideRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(r -> DtoMapper.toRideDto(r, true, null, null))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(Map.of("rides", list)));
    }

    @DeleteMapping("/rides/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> removeRide(@PathVariable UUID id) {
        Ride ride = rideRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AppException(HttpStatus.NOT_FOUND, "Ride not found.", "RIDE_NOT_FOUND"));

        List<Booking> activeBookings = bookingRepository.findByRideIdAndStatusIn(
                id, List.of(BookingStatus.PENDING, BookingStatus.ACCEPTED)
        );
        List<UUID> passengerIds = activeBookings.stream().map(b -> b.getPassenger().getId()).toList();
        UUID driverId = ride.getDriver().getId();
        String origin = ride.getOrigin();
        String destination = ride.getDestination();
        String date = ride.getDepartureDate();

        rideRepository.delete(ride);

        notificationService.create(
                driverId,
                NotificationType.RIDE_CANCELLED,
                "Ride Removed by Moderation",
                "Your ride " + origin + " → " + destination + " (" + date + ") was removed by an administrator.",
                null,
                null
        );
        for (UUID passengerId : passengerIds) {
            notificationService.create(
                    passengerId,
                    NotificationType.RIDE_CANCELLED,
                    "Booked Ride Removed",
                    "The ride " + origin + " → " + destination + " (" + date + ") is no longer available.",
                    null,
                    null
            );
        }

        return ResponseEntity.ok(ApiResponse.ok(Map.of("deletedId", id.toString()), "Ride removed from the platform."));
    }

    @GetMapping("/bookings")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<Map<String, Object>>> bookings() {
        var list = bookingRepository.findAllByOrderByCreatedAtDesc().stream().map(b -> DtoMapper.toBookingDto(
                b,
                null,
                DtoMapper.toPublicUserDto(b.getPassenger(), true, true),
                DtoMapper.toRideDto(b.getRide(), false, null, null)
        )).toList();
        return ResponseEntity.ok(ApiResponse.ok(Map.of("bookings", list)));
    }
}
