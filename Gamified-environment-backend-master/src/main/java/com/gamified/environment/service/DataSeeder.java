package com.gamified.environment.service;

import com.gamified.environment.entity.*;
import com.gamified.environment.repo.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final EnvironmentalChallengeRepository challengeRepository;
    private final LessonRepository lessonRepository;
    private final ModuleRepository moduleRepository;
    private final BadgeRepository badgeRepository;
    private final QuizRepository quizRepository;
    private final QuizQuestionRepository questionRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        System.out.println("Checking database seed state...");

        seedUsers();

        if (moduleRepository.count() > 0) {
            System.out.println("Modules already exist. Updating lesson content and quizzes...");
            updateLessonContent();
            seedQuizzes();
            return;
        }

        seedModulesAndLessons();
        seedChallenges();
        seedBadges();
        seedQuizzes();

        System.out.println("Database seeding completed successfully.");
    }

    // ==================================================
    // USERS
    // ==================================================
    private void seedUsers() {

        if (!userRepository.existsByUsername("admin")) {
            userRepository.save(User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .displayName("Admin User")
                    .role(Role.ADMIN)
                    .xp(10000L)
                    .level(10)
                    .gems(500)
                    .streak(0)
                    .avatar("avatar1")
                    .build());
        }

        if (!userRepository.existsByUsername("educator")) {
            userRepository.save(User.builder()
                    .username("educator")
                    .password(passwordEncoder.encode("educator123"))
                    .displayName("Mrs. Frizzle")
                    .role(Role.EDUCATOR)
                    .xp(5000L)
                    .level(8)
                    .gems(300)
                    .streak(0)
                    .avatar("avatar2")
                    .build());
        }

        if (!userRepository.existsByUsername("partner")) {
            userRepository.save(User.builder()
                    .username("partner")
                    .password(passwordEncoder.encode("partner123"))
                    .displayName("Green Earth NGO")
                    .role(Role.COMMUNITY_PARTNER)
                    .xp(2000L)
                    .level(5)
                    .gems(100)
                    .streak(0)
                    .avatar("avatar3")
                    .build());
        }

        if (userRepository.count() < 6) {
            for (int i = 1; i <= 5; i++) {
                userRepository.save(User.builder()
                        .username("user" + i)
                        .password(passwordEncoder.encode("password"))
                        .displayName("Player " + i)
                        .role(Role.USER)
                        .xp((long) i * 100)
                        .level(i)
                        .streak(i % 7)
                        .gems(i * 10)
                        .avatar("avatar" + ((i % 6) + 1))
                        .build());
            }
        }
    }

    // ==================================================
    // MODULES & LESSONS
    // ==================================================
    private void seedModulesAndLessons() {

        LearningModule module1 = moduleRepository.save(
                LearningModule.builder()
                        .title("The Green Beginning")
                        .description("Learn the basics of environmental conservation")
                        .difficulty("EASY")
                        .orderIndex(1)
                        .build());

        LearningModule module2 = moduleRepository.save(
                LearningModule.builder()
                        .title("Forests & Wildlife")
                        .description("Discover the importance of forests and biodiversity")
                        .difficulty("MEDIUM")
                        .orderIndex(2)
                        .build());

        LearningModule module3 = moduleRepository.save(
                LearningModule.builder()
                        .title("Oceans & Water")
                        .description("Explore marine ecosystems and water conservation")
                        .difficulty("HARD")
                        .orderIndex(3)
                        .build());

        // Module 1 Lessons
        createLesson(module1, 1, "What is Sustainability?",
                "Learn the fundamentals of sustainable living");

        createLesson(module1, 2, "Reduce, Reuse, Recycle",
                "Master the 3 R's of waste management");

        createLesson(module1, 3, "Energy Conservation",
                "Discover ways to save energy at home");

        createLesson(module1, 4, "Water Conservation",
                "Learn to conserve our most precious resource");

        // Module 2 Lessons
        createLesson(module2, 1, "Forest Ecosystems",
                "Understand how forests support life");

        createLesson(module2, 2, "Deforestation Impact",
                "Learn about the effects of losing forests");

        createLesson(module2, 3, "Wildlife Protection",
                "Discover endangered species and conservation");

        createLesson(module2, 4, "Planting Trees",
                "Get hands-on with reforestation");

        // Module 3 Lessons
        createLesson(module3, 1, "Ocean Life",
                "Explore the diversity of marine ecosystems");

        createLesson(module3, 2, "Plastic Pollution",
                "Understand the plastic crisis in our oceans");

        createLesson(module3, 3, "Clean Water Access",
                "Learn about global water challenges");

        createLesson(module3, 4, "Marine Conservation",
                "Discover ways to protect our oceans");
    }

    private void createLesson(LearningModule module, int order,
                              String title, String description) {

        lessonRepository.save(
                Lesson.builder()
                        .title(title)
                        .description(description)
                        .content(buildLessonContent(title, description))
                        .module(module)
                        .orderIndex(order)
                        .xpReward(25)
                        .fileName(null)
                        .fileUrl(null)
                        .build()
        );
    }

    // ==================================================
    // UPDATE EXISTING LESSONS
    // ==================================================
    private void updateLessonContent() {
        List<Lesson> lessons = lessonRepository.findAll();
        for (Lesson lesson : lessons) {
            lesson.setPublished(true);
            lesson.setDraft(false);
            if (lesson.getContent() == null
                    || lesson.getContent().length() < 200) {
                lesson.setContent(buildLessonContent(lesson.getTitle(), lesson.getDescription()));
            }
            if (lesson.getXpReward() == null || lesson.getXpReward() == 0) {
                lesson.setXpReward(25);
            }
        }
        lessonRepository.saveAll(lessons);
        System.out.println("Updated " + lessons.size() + " lessons: content + published=true");
    }

    private String buildLessonContent(String title, String description) {
        Map<String, String> richContent = Map.ofEntries(
            Map.entry("What is Sustainability?",
                "<h2>What is Sustainability?</h2>"
                + "<p>Sustainability means meeting our own needs without compromising the ability of future generations to meet their own needs. It covers three pillars: <strong>environmental</strong>, <strong>economic</strong>, and <strong>social</strong>.</p>"
                + "<h3>Why It Matters</h3>"
                + "<ul><li>Climate change is accelerating — global temperatures have risen by over 1.1°C since pre-industrial times.</li>"
                + "<li>Biodiversity is declining — 1 million species face extinction.</li>"
                + "<li>Resource depletion — we consume 1.7 planets worth of resources per year.</li></ul>"
                + "<h3>The 3 Pillars of Sustainability</h3>"
                + "<ol><li><strong>Environmental:</strong> Protecting natural ecosystems, reducing pollution, conserving resources.</li>"
                + "<li><strong>Economic:</strong> Creating systems that support long-term economic health without exploiting resources.</li>"
                + "<li><strong>Social:</strong> Ensuring people have access to basic needs, education, and fair treatment.</li></ol>"
                + "<h3>Sustainable Development Goals (SDGs)</h3>"
                + "<p>The United Nations has outlined 17 Sustainable Development Goals (SDGs) to guide humanity toward a sustainable future by 2030. These range from no poverty (#1) to climate action (#13) to life below water (#14).</p>"
                + "<blockquote><em>\"The Earth does not belong to us — we belong to the Earth.\"</em></blockquote>"
                + "<h3>Quick Actions You Can Take Today</h3>"
                + "<ul><li>Carry a reusable bag and water bottle.</li><li>Choose local, seasonal food.</li><li>Walk or cycle instead of driving short distances.</li></ul>"),

            Map.entry("Reduce, Reuse, Recycle",
                "<h2>Reduce, Reuse, Recycle</h2>"
                + "<p>The <strong>3 R's</strong> form the foundation of modern waste management and are listed in order of priority — reducing waste is better than reusing, which is better than recycling.</p>"
                + "<h3>1. Reduce</h3>"
                + "<p>The most powerful step. Reducing means buying and using less in the first place.</p>"
                + "<ul><li>Choose products with minimal packaging.</li><li>Buy only what you need.</li><li>Go paperless — use digital documents.</li></ul>"
                + "<h3>2. Reuse</h3>"
                + "<p>Give items a second life before throwing them away.</p>"
                + "<ul><li>Use refillable containers.</li><li>Donate old clothes and furniture.</li><li>Repair broken items instead of replacing them.</li></ul>"
                + "<h3>3. Recycle</h3>"
                + "<p>Convert waste into new materials. Recycling saves energy and raw materials.</p>"
                + "<ul><li><strong>Paper:</strong> Recycling 1 ton saves 17 trees and 7,000 gallons of water.</li>"
                + "<li><strong>Plastic:</strong> Only 9% of all plastic ever produced has been recycled.</li>"
                + "<li><strong>Aluminium:</strong> Recycling aluminium uses 95% less energy than making new aluminium.</li></ul>"
                + "<h3>Beyond the 3 R's: The 5 R's</h3>"
                + "<p>Modern sustainability expands to <strong>Refuse → Reduce → Reuse → Repurpose → Recycle</strong>.</p>"
                + "<h3>Waste by Numbers</h3>"
                + "<p>Globally, we generate 2.01 billion tonnes of solid waste annually. By 2050, this is projected to grow to 3.40 billion tonnes.</p>"),

            Map.entry("Energy Conservation",
                "<h2>Energy Conservation</h2>"
                + "<p>Energy conservation means using less energy to reduce costs and environmental impact. About <strong>73% of global greenhouse gas emissions</strong> come from energy use.</p>"
                + "<h3>Types of Energy</h3>"
                + "<ul><li><strong>Fossil Fuels:</strong> Coal, oil, natural gas — non-renewable, high CO₂ output.</li>"
                + "<li><strong>Renewable Energy:</strong> Solar, wind, hydro, geothermal — clean and sustainable.</li></ul>"
                + "<h3>How to Conserve Energy at Home</h3>"
                + "<ol><li>Switch to LED bulbs — they use 75% less energy than incandescent bulbs.</li>"
                + "<li>Unplug electronics when not in use — standby power can account for 10% of home energy use.</li>"
                + "<li>Use smart power strips and programmable thermostats.</li>"
                + "<li>Insulate your home properly to reduce heating/cooling needs.</li>"
                + "<li>Wash clothes in cold water — 90% of washing machine energy goes to heating water.</li></ol>"
                + "<h3>Renewable Energy Transition</h3>"
                + "<p>Solar panel costs have dropped by <strong>89%</strong> since 2010. Wind energy now powers over 10% of global electricity. Transitioning to renewables is both possible and increasingly affordable.</p>"
                + "<h3>Energy Star & Efficiency Ratings</h3>"
                + "<p>Look for Energy Star certified appliances — they use 10–50% less energy than standard models.</p>"),

            Map.entry("Water Conservation",
                "<h2>Water Conservation</h2>"
                + "<p>Only <strong>3% of Earth's water is fresh water</strong>, and most of that is locked in glaciers. Less than 1% is accessible for human use. Conserving water is critical for survival.</p>"
                + "<h3>The Water Crisis</h3>"
                + "<ul><li>2.2 billion people lack access to safe drinking water.</li>"
                + "<li>By 2025, half the world's population could face water scarcity.</li>"
                + "<li>Agriculture accounts for 70% of global freshwater withdrawals.</li></ul>"
                + "<h3>Water Conservation Tips</h3>"
                + "<ol><li><strong>Fix leaks:</strong> A dripping tap wastes up to 20 litres per day.</li>"
                + "<li><strong>Shorter showers:</strong> Each minute saved reduces water use by ~9 litres.</li>"
                + "<li><strong>Turn off the tap</strong> while brushing teeth (saves 6 litres/minute).</li>"
                + "<li><strong>Collect rainwater</strong> for garden irrigation.</li>"
                + "<li><strong>Choose drought-resistant plants</strong> in your garden.</li></ol>"
                + "<h3>Virtual Water</h3>"
                + "<p>Every product we buy has a <em>virtual water footprint</em>. A single cotton t-shirt requires 2,700 litres of water to produce. A beef burger uses approximately 2,400 litres.</p>"
                + "<h3>Water Recycling</h3>"
                + "<p>Greywater (from sinks and showers) can be treated and reused for irrigation, reducing household water consumption by up to 30%.</p>"),

            Map.entry("Forest Ecosystems",
                "<h2>Forest Ecosystems</h2>"
                + "<p>Forests cover about <strong>31% of Earth's land area</strong> and are home to 80% of terrestrial biodiversity. They are vital carbon sinks, absorbing about 2.6 billion tonnes of CO₂ per year.</p>"
                + "<h3>Types of Forests</h3>"
                + "<ul><li><strong>Tropical Rainforests:</strong> Amazon, Congo — highest biodiversity, year-round warmth and rain.</li>"
                + "<li><strong>Temperate Forests:</strong> Europe, eastern USA — deciduous trees, four seasons.</li>"
                + "<li><strong>Boreal Forests (Taiga):</strong> Canada, Russia — coniferous trees, cold climates.</li></ul>"
                + "<h3>Ecosystem Services of Forests</h3>"
                + "<ol><li><strong>Carbon sequestration:</strong> Absorb CO₂, mitigating climate change.</li>"
                + "<li><strong>Water regulation:</strong> Trees absorb rainfall, reduce flooding, maintain water cycles.</li>"
                + "<li><strong>Oxygen production:</strong> One large tree produces enough oxygen for two people per day.</li>"
                + "<li><strong>Soil protection:</strong> Tree roots prevent erosion and maintain soil fertility.</li>"
                + "<li><strong>Biodiversity habitat:</strong> Provide food and shelter for millions of species.</li></ol>"
                + "<h3>The Amazon Rainforest</h3>"
                + "<p>The Amazon spans 5.5 million km² across 9 countries and produces 20% of the world's oxygen. It is often called the \"lungs of the Earth.\"</p>"),

            Map.entry("Deforestation Impact",
                "<h2>Deforestation Impact</h2>"
                + "<p>Deforestation is the large-scale removal of forests. We lose approximately <strong>15 billion trees per year</strong> — that's 10 million hectares of forest annually.</p>"
                + "<h3>Main Causes</h3>"
                + "<ul><li><strong>Agriculture:</strong> 80% of deforestation — cattle ranching, soy, palm oil.</li>"
                + "<li><strong>Logging:</strong> Timber for furniture, paper, construction.</li>"
                + "<li><strong>Mining:</strong> Clearing land for resource extraction.</li>"
                + "<li><strong>Urbanisation:</strong> Cities expanding into forested areas.</li></ul>"
                + "<h3>Consequences</h3>"
                + "<ol><li><strong>Climate change:</strong> Forests store carbon — deforestation releases it. Accounts for ~10% of global CO₂ emissions.</li>"
                + "<li><strong>Biodiversity loss:</strong> 137 species of plants, animals, and insects are lost every day due to deforestation.</li>"
                + "<li><strong>Water cycle disruption:</strong> Less rainfall, increased drought risk.</li>"
                + "<li><strong>Soil erosion:</strong> Without tree roots, topsoil washes away, reducing agricultural productivity.</li>"
                + "<li><strong>Indigenous displacement:</strong> Over 1 billion people depend on forests for their livelihoods.</li></ol>"
                + "<h3>What Can Be Done?</h3>"
                + "<p>Certification programs like <strong>FSC (Forest Stewardship Council)</strong> ensure timber is sustainably sourced. Reducing beef and palm oil consumption directly lowers deforestation demand.</p>"),

            Map.entry("Wildlife Protection",
                "<h2>Wildlife Protection</h2>"
                + "<p>The world is facing its <strong>sixth mass extinction</strong>. Species are disappearing at 1,000 times the natural background rate, primarily due to human activity.</p>"
                + "<h3>Threats to Wildlife</h3>"
                + "<ul><li><strong>Habitat destruction:</strong> The #1 cause — deforestation, wetland drainage, urban sprawl.</li>"
                + "<li><strong>Climate change:</strong> Shifting habitats, disrupted migration and breeding cycles.</li>"
                + "<li><strong>Poaching & Illegal Trade:</strong> Wildlife trafficking is a $20 billion per year illegal industry.</li>"
                + "<li><strong>Invasive species:</strong> Non-native species outcompeting or preying on native wildlife.</li>"
                + "<li><strong>Pollution:</strong> Pesticides, plastic, and chemical runoff harm wildlife.</li></ul>"
                + "<h3>Critically Endangered Species</h3>"
                + "<ul><li><strong>Amur Leopard:</strong> ~100 left in the wild.</li>"
                + "<li><strong>Javan Rhino:</strong> ~75 left, found only in one national park.</li>"
                + "<li><strong>Vaquita Porpoise:</strong> Fewer than 10 individuals remain.</li></ul>"
                + "<h3>Conservation Strategies</h3>"
                + "<ol><li>Protected areas — national parks and wildlife reserves now cover 15% of land.</li>"
                + "<li>Captive breeding programs and reintroduction.</li>"
                + "<li>Anti-poaching patrols and stronger legal penalties.</li>"
                + "<li>Habitat corridors connecting fragmented ecosystems.</li></ol>"),

            Map.entry("Planting Trees",
                "<h2>Planting Trees</h2>"
                + "<p>Tree planting is one of the most powerful tools to combat climate change. Scientists estimate planting <strong>1 trillion trees</strong> could absorb 205 billion tonnes of carbon.</p>"
                + "<h3>Benefits of Planting Trees</h3>"
                + "<ul><li>A mature tree absorbs 48 pounds (22 kg) of CO₂ per year.</li>"
                + "<li>Trees cool urban areas by up to 8°C, reducing the heat island effect.</li>"
                + "<li>Trees increase property values by up to 15%.</li>"
                + "<li>Forests provide habitat, clean air, and clean water.</li></ul>"
                + "<h3>How to Plant a Tree Correctly</h3>"
                + "<ol><li><strong>Choose the right species</strong> for your climate and soil type.</li>"
                + "<li><strong>Dig a wide hole</strong> — 2–3x the width of the root ball, same depth.</li>"
                + "<li><strong>Remove packaging</strong> from root ball completely.</li>"
                + "<li><strong>Plant at the right depth</strong> — root flare should be at ground level.</li>"
                + "<li><strong>Water generously</strong> after planting and weekly for the first year.</li>"
                + "<li><strong>Mulch around the base</strong> to retain moisture and suppress weeds.</li></ol>"
                + "<h3>Global Reforestation Efforts</h3>"
                + "<p>The <strong>Bonn Challenge</strong> aims to restore 350 million hectares of forest by 2030. Ethiopia planted 350 million trees in a single day in 2019. The Great Green Wall project aims to create an 8,000 km forest belt across Africa.</p>"),

            Map.entry("Ocean Life",
                "<h2>Ocean Life</h2>"
                + "<p>Oceans cover <strong>71% of Earth's surface</strong> and contain 97% of all water. They are home to 230,000 known species — and potentially millions more undiscovered.</p>"
                + "<h3>Ocean Zones</h3>"
                + "<ul><li><strong>Sunlight Zone (Epipelagic, 0–200m):</strong> Where most marine life lives — coral reefs, fish, sea turtles.</li>"
                + "<li><strong>Twilight Zone (Mesopelagic, 200–1000m):</strong> Dim light, bioluminescent creatures.</li>"
                + "<li><strong>Midnight Zone (Bathypelagic, 1000–4000m):</strong> Total darkness, extreme pressure.</li>"
                + "<li><strong>Abyssal Zone (4000–6000m):</strong> Near-freezing, crushing pressure.</li></ul>"
                + "<h3>Coral Reefs</h3>"
                + "<p>Coral reefs occupy less than 1% of the ocean floor but support <strong>25% of all marine species</strong>. They are sometimes called the \"rainforests of the sea.\"</p>"
                + "<ul><li>Coral bleaching events are increasing due to rising sea temperatures.</li>"
                + "<li>The Great Barrier Reef has lost 50% of its coral since 1995.</li></ul>"
                + "<h3>Ocean's Role in Climate</h3>"
                + "<p>Oceans absorb <strong>30% of CO₂</strong> produced by humans and have absorbed 90% of the excess heat from climate change. This is causing ocean acidification and warming — threatening all marine life.</p>"),

            Map.entry("Plastic Pollution",
                "<h2>Plastic Pollution</h2>"
                + "<p>Over <strong>8 million tonnes of plastic</strong> enter our oceans every year. If current trends continue, there will be more plastic than fish in the ocean by weight by 2050.</p>"
                + "<h3>The Scale of the Problem</h3>"
                + "<ul><li>Only 9% of plastic ever produced has been recycled.</li>"
                + "<li>12% has been incinerated. The remaining 79% sits in landfills or the environment.</li>"
                + "<li>Plastic takes 400–1,000 years to decompose.</li>"
                + "<li>There are 5 major ocean garbage patches — the Great Pacific Garbage Patch is twice the size of Texas.</li></ul>"
                + "<h3>Impact on Marine Life</h3>"
                + "<ul><li>1 million seabirds and 100,000 marine mammals die from plastic pollution yearly.</li>"
                + "<li>Sea turtles mistake plastic bags for jellyfish.</li>"
                + "<li><strong>Microplastics</strong> (particles &lt;5mm) have been found in fish, drinking water, and even human blood.</li></ul>"
                + "<h3>Solutions</h3>"
                + "<ol><li>Refuse single-use plastics (bags, straws, cutlery).</li>"
                + "<li>Support policies banning single-use plastics — 127 countries have some form of plastic regulation.</li>"
                + "<li>Participate in beach and river clean-ups.</li>"
                + "<li>Choose products with plastic-free or minimal packaging.</li>"
                + "<li>Support companies developing biodegradable alternatives.</li></ol>"),

            Map.entry("Clean Water Access",
                "<h2>Clean Water Access</h2>"
                + "<p><strong>2.2 billion people</strong> — nearly 1 in 3 — lack access to safe drinking water. 4.2 billion people lack safely managed sanitation. The water crisis is one of the most urgent global challenges.</p>"
                + "<h3>Why Water Access Is Unequal</h3>"
                + "<ul><li><strong>Geography:</strong> Arid regions and remote areas lack reliable water sources.</li>"
                + "<li><strong>Infrastructure:</strong> Poor countries lack pipes, treatment plants, and distribution systems.</li>"
                + "<li><strong>Pollution:</strong> Industrial and agricultural runoff contaminates water supplies.</li>"
                + "<li><strong>Climate change:</strong> Droughts and floods make water availability unpredictable.</li></ul>"
                + "<h3>Health Impacts</h3>"
                + "<p>Contaminated water causes diseases like cholera, typhoid, and dysentery. <strong>3.5 million people die</strong> each year from water-related diseases — mostly children under 5.</p>"
                + "<h3>Solutions and Innovations</h3>"
                + "<ol><li><strong>Point-of-use water purification:</strong> Low-cost filters, solar disinfection (SODIS).</li>"
                + "<li><strong>Rainwater harvesting:</strong> Collecting and storing rainwater for household use.</li>"
                + "<li><strong>Fog catchers:</strong> Net systems in coastal fog zones collect up to 200 litres per day.</li>"
                + "<li><strong>Desalination:</strong> Over 300 million people get water from desalination plants.</li></ol>"
                + "<h3>SDG 6: Clean Water and Sanitation</h3>"
                + "<p>The UN's SDG 6 aims to ensure universal access to safe and affordable drinking water by 2030.</p>"),

            Map.entry("Marine Conservation",
                "<h2>Marine Conservation</h2>"
                + "<p>Marine conservation protects ocean ecosystems and the biodiversity within them. The ocean generates <strong>50% of Earth's oxygen</strong>, regulates climate, and supports the livelihoods of 3 billion people.</p>"
                + "<h3>Threats to Marine Ecosystems</h3>"
                + "<ul><li><strong>Overfishing:</strong> 34% of fish stocks are overfished; 60% are at maximum capacity.</li>"
                + "<li><strong>Climate change:</strong> Ocean warming, acidification, and sea level rise.</li>"
                + "<li><strong>Plastic pollution:</strong> 8 million tonnes enter oceans annually.</li>"
                + "<li><strong>Coastal development:</strong> Mangroves and seagrass beds destroyed for tourism and development.</li></ul>"
                + "<h3>Marine Protected Areas (MPAs)</h3>"
                + "<p>MPAs are designated zones where human activity is regulated. Only <strong>7.7%</strong> of the ocean is currently protected — far below the 30% target scientists recommend.</p>"
                + "<h3>Conservation Success Stories</h3>"
                + "<ul><li>The <strong>Humpback Whale</strong> population rebounded from near extinction after the 1986 whaling ban — now over 80,000 individuals.</li>"
                + "<li><strong>Sea otters</strong> in California recovered after being hunted to near extinction.</li>"
                + "<li>The <strong>Palmyra Atoll</strong> no-take zone showed a 3x increase in fish biomass within a decade.</li></ul>"
                + "<h3>How You Can Help</h3>"
                + "<ol><li>Eat sustainably sourced seafood — look for MSC (Marine Stewardship Council) certification.</li>"
                + "<li>Reduce plastic use and participate in coastal clean-ups.</li>"
                + "<li>Support marine conservation organisations.</li>"
                + "<li>Choose reef-safe sunscreen when swimming in coral reef areas.</li></ol>")
        );

        String richHtml = richContent.get(title);
        if (richHtml != null) {
            return richHtml;
        }
        // Fallback for any lesson not in the map
        return "<h2>" + title + "</h2>"
            + "<p class=\"lead\">" + description + "</p>"
            + "<h3>Overview</h3>"
            + "<p>This lesson explores key concepts around <strong>" + title.toLowerCase() + "</strong> and its role in environmental sustainability.</p>"
            + "<h3>Key Points</h3>"
            + "<ul><li>Understanding the basics of " + title.toLowerCase() + "</li>"
            + "<li>Practical steps you can take</li>"
            + "<li>The bigger environmental picture</li></ul>"
            + "<h3>Take Action</h3>"
            + "<p>Apply what you've learned and earn your XP reward by completing this lesson!</p>";
    }

    // ==================================================
    // QUIZZES
    // ==================================================
    private void seedQuizzes() {
        // Check if quizzes already have questions populated
        long quizCount = quizRepository.count();
        long questionCount = questionRepository.count();
        
        if (quizCount > 0 && questionCount > 0) {
            System.out.println("Quizzes with questions already exist. Skipping quiz seed.");
            System.out.println("  (" + quizCount + " quizzes, " + questionCount + " questions)");
            return;
        }

        try {
            // If quizzes exist but have no questions, delete them and start fresh
            if (quizCount > 0) {
                System.out.println("Found " + quizCount + " quizzes with no questions. Clearing and re-seeding...");
                quizRepository.deleteAll();
            }

            List<Lesson> lessons = lessonRepository.findAll();
            System.out.println("Found " + lessons.size() + " lessons. Building quiz map...");
            Map<String, Lesson> byTitle = new java.util.HashMap<>();
            for (Lesson l : lessons) {
                byTitle.put(l.getTitle(), l);
                System.out.println("  - " + l.getTitle() + " (ID: " + l.getId() + ")");
            }

            System.out.println("Starting quiz creation...");

            // Quiz 1 – What is Sustainability?
            createQuiz(byTitle.get("What is Sustainability?"), "Sustainability Basics Quiz", 70, 120,
                new String[][]{
                    {"What does sustainability mean?",
                     "Using as many resources as possible",
                     "Meeting present needs without compromising future generations",
                     "Growing the economy at any cost",
                     "Ignoring environmental concerns", "B"},
                    {"How many pillars does sustainability have?",
                     "1", "2", "3", "4", "C"},
                    {"How much have global temperatures risen since pre-industrial times?",
                     "0.2°C", "0.5°C", "1.1°C", "3.0°C", "C"},
                    {"How many planets worth of resources do we consume per year?",
                     "0.5", "1.0", "1.7", "2.5", "C"}
                });

            // Quiz 2 – Reduce, Reuse, Recycle
            createQuiz(byTitle.get("Reduce, Reuse, Recycle"), "The 3 R's Quiz", 70, 120,
                new String[][]{
                    {"Which R is the most important?",
                     "Recycle", "Reuse", "Reduce", "Repurpose", "C"},
                    {"How many trees does recycling 1 ton of paper save?",
                     "5", "10", "17", "25", "C"},
                    {"What percentage of all plastic ever produced has been recycled?",
                     "9%", "25%", "50%", "75%", "A"},
                    {"Recycling aluminium uses how much less energy than making new aluminium?",
                     "25%", "50%", "75%", "95%", "D"}
                });

            // Quiz 3 – Energy Conservation
            createQuiz(byTitle.get("Energy Conservation"), "Energy Conservation Quiz", 70, 120,
                new String[][]{
                    {"What percentage of global greenhouse gas emissions come from energy use?",
                     "30%", "50%", "73%", "90%", "C"},
                    {"How much less energy do LED bulbs use vs incandescent bulbs?",
                     "25%", "50%", "75%", "90%", "C"},
                    {"By how much have solar panel costs dropped since 2010?",
                     "30%", "60%", "75%", "89%", "D"},
                    {"What percentage of washing machine energy goes to heating water?",
                     "40%", "60%", "75%", "90%", "D"}
                });

            // Quiz 4 – Forest Ecosystems
            createQuiz(byTitle.get("Forest Ecosystems"), "Forest Ecosystems Quiz", 70, 120,
                new String[][]{
                    {"What percentage of Earth's land area do forests cover?",
                     "15%", "31%", "50%", "65%", "B"},
                    {"How much CO₂ do forests absorb per year?",
                     "500 million tonnes", "1 billion tonnes", "2.6 billion tonnes", "5 billion tonnes", "C"},
                    {"What percentage of terrestrial biodiversity lives in forests?",
                     "20%", "50%", "80%", "95%", "C"},
                    {"Which forest type has the highest biodiversity?",
                     "Boreal Forest", "Temperate Forest", "Tropical Rainforest", "Mediterranean Shrubland", "C"}
                });

            // Quiz 5 – Plastic Pollution
            createQuiz(byTitle.get("Plastic Pollution"), "Plastic Pollution Quiz", 70, 120,
                new String[][]{
                    {"How many tonnes of plastic enter the ocean each year?",
                     "1 million", "4 million", "8 million", "20 million", "C"},
                    {"How long does plastic take to decompose?",
                     "10–50 years", "50–100 years", "100–200 years", "400–1,000 years", "D"},
                    {"What percentage of all plastic produced has ever been recycled?",
                     "9%", "30%", "50%", "70%", "A"},
                    {"What are microplastics?",
                     "Plastic items smaller than a shoe box",
                     "Plastic particles smaller than 5mm",
                     "Biodegradable plastic",
                     "Recycled plastic pellets", "B"}
                });

            // Quiz 6 – Marine Conservation
            createQuiz(byTitle.get("Marine Conservation"), "Marine Conservation Quiz", 70, 120,
                new String[][]{
                    {"What percentage of Earth's oxygen do oceans generate?",
                     "10%", "25%", "50%", "75%", "C"},
                    {"What percentage of fish stocks are currently overfished?",
                     "10%", "20%", "34%", "60%", "C"},
                    {"What percentage of the ocean is currently protected?",
                     "2%", "7.7%", "15%", "30%", "B"},
                    {"What certification should you look for when buying seafood?",
                     "FSC", "ISO 9001", "MSC", "USDA Organic", "C"}
                });

            long finalCount = quizRepository.count();
            System.out.println("✓ Quizzes seeded successfully. Total quizzes in DB: " + finalCount);
        } catch (Exception e) {
            System.err.println("ERROR during quiz seeding: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void createQuiz(Lesson lesson, String title, int passingScore,
                            int timeLimitSeconds, String[][] questions) {
        if (lesson == null) return;

        try {
            // Create and save quiz first
            Quiz quiz = Quiz.builder()
                    .title(title)
                    .passingScore(passingScore)
                    .timeLimitSeconds(timeLimitSeconds)
                    .lesson(lesson)
                    .build();
            quiz = quizRepository.save(quiz);
            System.out.println("Created quiz: " + quiz.getId() + " for lesson: " + lesson.getId());

            // Now save each question individually
            for (String[] q : questions) {
                QuizQuestion qq = QuizQuestion.builder()
                        .question(q[0])
                        .optionA(q[1])
                        .optionB(q[2])
                        .optionC(q[3])
                        .optionD(q[4])
                        .correctOption(q[5])
                        .quiz(quiz)
                        .build();
                // This will now persist the question with the quiz reference
                quiz.getQuestions().add(qq);
            }
            // Final save to persist the relationship
            quizRepository.save(quiz);
            System.out.println("Saved " + quiz.getQuestions().size() + " questions for quiz: " + quiz.getId());
        } catch (Exception e) {
            System.err.println("ERROR seeding quiz for lesson " + lesson.getId() + ": " + e.getMessage());
            e.printStackTrace();
        }
    }

    // ==================================================
    // CHALLENGES
    // ==================================================
    private void seedChallenges() {

        createChallenge("Plastic-Free Week",
                "Avoid single-use plastics for 7 days", "MEDIUM", 100);

        createChallenge("Plant a Tree",
                "Plant and care for a tree in your community", "EASY", 50);

        createChallenge("Energy Saver",
                "Reduce electricity usage by 20% this month", "HARD", 200);
    }

    private void createChallenge(String title, String description,
                                 String difficulty, int xp) {

        challengeRepository.save(
                EnvironmentalChallenge.builder()
                        .title(title)
                        .description(description)
                        .difficulty(difficulty)
                        .xpReward(xp)
                        .challengeType("SYSTEM")
                        .build()
        );
    }

    // ==================================================
    // BADGES
    // ==================================================
    private void seedBadges() {

        createBadge("First Steps",
                "Complete your first lesson", "BRONZE");

        createBadge("Quick Learner",
                "Complete 5 lessons", "SILVER");

        createBadge("Knowledge Master",
                "Complete all lessons in a module", "GOLD");
    }

    private void createBadge(String name,
                             String description,
                             String tier) {

        badgeRepository.save(
                Badge.builder()
                        .name(name)
                        .description(description)
                        .tier(tier)
                        .build()
        );
    }
}
