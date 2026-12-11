package com.sportsrental.config;

import com.sportsrental.model.*;
import com.sportsrental.repository.EquipmentRepository;
import com.sportsrental.repository.RentalRepository;
import com.sportsrental.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final EquipmentRepository equipmentRepository;
    private final RentalRepository rentalRepository;

    public DataInitializer(UserRepository userRepository,
                           EquipmentRepository equipmentRepository,
                           RentalRepository rentalRepository) {
        this.userRepository = userRepository;
        this.equipmentRepository = equipmentRepository;
        this.rentalRepository = rentalRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            seedUsers();
        }
        // Refresh with updated Indian Rupee pricing and crystal-clear images
        rentalRepository.deleteAll();
        equipmentRepository.deleteAll();
        seedEquipment();
        seedRentals();
    }

    private void seedUsers() {
        User admin = new User("SportEase Admin", "admin@sportease.com", "admin123", "+91-9876543210", Role.ADMIN);
        User user1 = new User("Alex Johnson", "alex@example.com", "user123", "+91-9811223344", Role.USER);
        User user2 = new User("Priya Sharma", "priya@example.com", "user123", "+91-9877001122", Role.USER);

        userRepository.saveAll(Arrays.asList(admin, user1, user2));
    }

    private void seedEquipment() {
        List<Equipment> items = Arrays.asList(
                new Equipment(
                        "Kookaburra Kahuna Pro Cricket Bat",
                        "Cricket",
                        "Premium Grade 1 English Willow cricket bat with exceptional balance, thick edges, and high power zone.",
                        "Kookaburra",
                        350.0,
                        500.0,
                        EquipmentCondition.BRAND_NEW,
                        4,
                        "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80"
                ),
                new Equipment(
                        "Adidas FIFA Pro Match Football",
                        "Football",
                        "Official size 5 match football featuring seamless thermally bonded surface for predictable trajectory and low water uptake.",
                        "Adidas",
                        150.0,
                        200.0,
                        EquipmentCondition.BRAND_NEW,
                        8,
                        "https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=800&q=80"
                ),
                new Equipment(
                        "Yonex Astrox 99 Pro Badminton Racket",
                        "Badminton",
                        "Head-heavy racket engineered for relentless attacking smashes and steep angles. Comes strung with BG65 at 26 lbs.",
                        "Yonex",
                        250.0,
                        300.0,
                        EquipmentCondition.EXCELLENT,
                        6,
                        "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80"
                ),
                new Equipment(
                        "Wilson Pro Staff 97 Tennis Racket",
                        "Tennis",
                        "Precision-oriented performance tennis racquet featuring Braid 45 construction for enhanced pocketing feel and pinpoint control.",
                        "Wilson",
                        300.0,
                        400.0,
                        EquipmentCondition.EXCELLENT,
                        5,
                        "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=80"
                ),
                new Equipment(
                        "Spalding NBA Official Leather Basketball",
                        "Basketball",
                        "Full-grain Horween leather indoor game basketball offering superior grip, moisture-wicking touch, and true bounce.",
                        "Spalding",
                        180.0,
                        250.0,
                        EquipmentCondition.EXCELLENT,
                        5,
                        "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=800&q=80"
                ),
                new Equipment(
                        "Bowflex SelectTech 552 Adjustable Dumbbells",
                        "Gym & Fitness",
                        "Rapid-dial adjustable dumbbell set shifting smoothly from 5 to 52.5 lbs in 2.5-pound increments for versatile strength workouts.",
                        "Bowflex",
                        400.0,
                        800.0,
                        EquipmentCondition.BRAND_NEW,
                        3,
                        "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80"
                ),
                new Equipment(
                        "Trek Marlin 7 All-Terrain Mountain Bike",
                        "Cycling",
                        "Cross-country trail bike with lightweight Alpha Silver aluminum frame, RockShox suspension fork, and 1x10 Shimano Deore drivetrain.",
                        "Trek",
                        650.0,
                        1500.0,
                        EquipmentCondition.GOOD,
                        3,
                        "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80"
                ),
                new Equipment(
                        "Butterfly Timo Boll ALC Table Tennis Bat Set",
                        "Table Tennis",
                        "Arylate-Carbon blade assembled with Tenergy 05 rubbers for dynamic spin, explosive counter-attacks, and crisp feedback.",
                        "Butterfly",
                        200.0,
                        300.0,
                        EquipmentCondition.EXCELLENT,
                        6,
                        "https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?auto=format&fit=crop&w=800&q=80"
                )
        );

        equipmentRepository.saveAll(items);
    }

    private void seedRentals() {
        User alex = userRepository.findByEmail("alex@example.com").orElse(null);
        if (alex == null) return;

        List<Equipment> equipmentList = equipmentRepository.findAll();
        if (equipmentList.isEmpty()) return;

        Equipment bat = equipmentList.get(0);
        Equipment ball = equipmentList.size() > 1 ? equipmentList.get(1) : bat;

        LocalDate now = LocalDate.now();

        // Sample completed booking
        Rental r1 = new Rental(
                alex,
                bat,
                now.minusDays(7),
                now.minusDays(4),
                4,
                bat.getPricePerDay(),
                bat.getPricePerDay() * 4,
                bat.getDepositAmount(),
                "Flat 402, Greenfield Heights, Sector 62",
                alex.getPhone(),
                "Weekend club tournament matches."
        );
        r1.setStatus(RentalStatus.COMPLETED);

        // Sample active booking
        Rental r2 = new Rental(
                alex,
                ball,
                now.plusDays(1),
                now.plusDays(3),
                3,
                ball.getPricePerDay(),
                ball.getPricePerDay() * 3,
                ball.getDepositAmount(),
                "Downtown Sports Arena, Ground 2",
                alex.getPhone(),
                "College intramural training."
        );
        r2.setStatus(RentalStatus.BOOKED);

        rentalRepository.saveAll(Arrays.asList(r1, r2));
    }
}
