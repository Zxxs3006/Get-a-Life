// Player Progression State (persistent across games)
const playerProgression = {
    level: 1,
    xp: 0,
    unlockedCareers: ['retail', 'unemployed'], // Starting careers
    totalGamesPlayed: 0,
    highestAge: 0,
    totalScore: 0,
    preferredCareer: null, // Career preference for higher chance
    questPoints: 0,
    dailyQuests: [],
    weeklyQuests: [],
    monthlyQuests: [],
    lastDailyReset: Date.now(),
    lastWeeklyReset: Date.now(),
    lastMonthlyReset: Date.now(),
    redeemedCodes: [],
    developerMode: false,
    preDeveloperCareers: [], // Store careers before developer mode for restoration
    achievements: [], // List of unlocked achievement IDs
    powerups: {}, // Available powerups: {powerupId: count}
    chickenMode: false, // Secret chicken mode unlocked
    chickenClicks: 0 // Track clicks for easter egg
};

// Load player progression from localStorage
function loadProgression() {
    const saved = localStorage.getItem('playerProgression');
    if (saved) {
        const data = JSON.parse(saved);
        Object.assign(playerProgression, data);
    }
}

function saveProgression() {
    localStorage.setItem('playerProgression', JSON.stringify(playerProgression));
}

// Game State
const gameState = {
    age: 0,
    progress: 0,
    money: 0,
    happiness: 100,
    health: 100,
    education: 0,
    social: 0,
    lifeStage: 'baby',
    career: null,
    careerLevel: 0,
    responsibilities: [],
    choices: [],
    ownedItems: [],
    isAlive: true,
    randomEventTimer: 0,
    difficulty: 'normal'
};

// Difficulty multipliers
const difficultySettings = {
    easy: {
        name: 'Easy',
        healthDecay: 0.5,
        happinessDecay: 0.5,
        eventChanceMultiplier: 0.5,
        negativeEffectsMultiplier: 0.6,
        positiveEffectsMultiplier: 1.3
    },
    normal: {
        name: 'Normal',
        healthDecay: 1,
        happinessDecay: 1,
        eventChanceMultiplier: 1,
        negativeEffectsMultiplier: 1,
        positiveEffectsMultiplier: 1
    },
    hard: {
        name: 'Hard',
        healthDecay: 1.5,
        happinessDecay: 1.5,
        eventChanceMultiplier: 1.5,
        negativeEffectsMultiplier: 1.5,
        positiveEffectsMultiplier: 0.8
    },
    extreme: {
        name: 'Extreme',
        healthDecay: 2.5,
        happinessDecay: 2.5,
        eventChanceMultiplier: 2.5,
        negativeEffectsMultiplier: 2.5,
        positiveEffectsMultiplier: 0.6
    },
    impossible: {
        name: 'IMPOSSIBLE',
        healthDecay: 3.5,
        happinessDecay: 3.5,
        eventChanceMultiplier: 3,
        negativeEffectsMultiplier: 3,
        positiveEffectsMultiplier: 0.4
    }
};

// Life Stages Configuration (slower progression)
const lifeStages = {
    baby: { name: 'Baby', minAge: 0, maxAge: 2, nextStage: 'child' },
    child: { name: 'Child', minAge: 3, maxAge: 12, nextStage: 'teen' },
    teen: { name: 'Teen', minAge: 13, maxAge: 19, nextStage: 'adult' },
    adult: { name: 'Adult', minAge: 20, maxAge: 64, nextStage: 'senior' },
    senior: { name: 'Senior', minAge: 65, maxAge: 100, nextStage: 'end' },
    end: { name: 'End of Life', minAge: 100, maxAge: 100, nextStage: null }
};

// Career Paths with unlock requirements
const careers = {
    // Starting careers (always unlocked)
    retail: {
        name: 'Retail Worker',
        salary: 40,
        educationRequired: 0,
        description: 'Entry-level job',
        icon: '🛒',
        unlockLevel: 0,
        category: 'starter'
    },
    unemployed: {
        name: 'Unemployed',
        salary: 0,
        educationRequired: 0,
        description: 'No job',
        icon: '😴',
        unlockLevel: 0,
        category: 'starter'
    },

    // Basic careers (unlock with levels)
    teacher: {
        name: 'Teacher',
        salary: 80,
        educationRequired: 50,
        description: 'Educate the next generation',
        icon: '👨‍🏫',
        unlockLevel: 2,
        category: 'basic'
    },
    artist: {
        name: 'Artist',
        salary: 60,
        educationRequired: 20,
        description: 'Express yourself creatively',
        icon: '🎨',
        unlockLevel: 2,
        category: 'basic'
    },
    nurse: {
        name: 'Nurse',
        salary: 100,
        educationRequired: 60,
        description: 'Healthcare professional',
        icon: '👩‍⚕️',
        unlockLevel: 3,
        category: 'basic'
    },

    // Advanced careers
    engineer: {
        name: 'Engineer',
        salary: 150,
        educationRequired: 70,
        description: 'Build the future with technology',
        icon: '⚙️',
        unlockLevel: 4,
        category: 'advanced'
    },
    athlete: {
        name: 'Athlete',
        salary: 180,
        educationRequired: 10,
        description: 'Professional sports star',
        icon: '🏆',
        unlockLevel: 4,
        category: 'advanced'
    },
    doctor: {
        name: 'Doctor',
        salary: 200,
        educationRequired: 80,
        description: 'High-paying medical career',
        icon: '👨‍⚕️',
        unlockLevel: 5,
        category: 'advanced'
    },
    lawyer: {
        name: 'Lawyer',
        salary: 220,
        educationRequired: 85,
        description: 'Legal mastermind',
        icon: '⚖️',
        unlockLevel: 5,
        category: 'advanced'
    },

    // Elite careers
    business: {
        name: 'Business Owner',
        salary: 250,
        educationRequired: 40,
        description: 'Run your own empire',
        icon: '💼',
        unlockLevel: 6,
        category: 'elite'
    },
    scientist: {
        name: 'Scientist',
        salary: 190,
        educationRequired: 90,
        description: 'Discover the unknown',
        icon: '🔬',
        unlockLevel: 6,
        category: 'elite'
    },
    celebrity: {
        name: 'Celebrity',
        salary: 300,
        educationRequired: 30,
        description: 'Famous and wealthy',
        icon: '⭐',
        unlockLevel: 7,
        category: 'elite'
    },
    politician: {
        name: 'Politician',
        salary: 180,
        educationRequired: 75,
        description: 'Lead and make change',
        icon: '🏛️',
        unlockLevel: 7,
        category: 'elite'
    },

    // Legendary careers
    astronaut: {
        name: 'Astronaut',
        salary: 280,
        educationRequired: 95,
        description: 'Explore space and beyond',
        icon: '🚀',
        unlockLevel: 8,
        category: 'legendary'
    },
    ceo: {
        name: 'CEO',
        salary: 400,
        educationRequired: 80,
        description: 'Lead a massive corporation',
        icon: '👔',
        unlockLevel: 9,
        category: 'legendary'
    },
    inventor: {
        name: 'Inventor',
        salary: 350,
        educationRequired: 85,
        description: 'Create world-changing inventions',
        icon: '💡',
        unlockLevel: 9,
        category: 'legendary'
    },
    president: {
        name: 'President',
        salary: 500,
        educationRequired: 90,
        description: 'Leader of a nation',
        icon: '🎖️',
        unlockLevel: 10,
        category: 'legendary'
    },
    // SECRET CHICKEN CAREERS
    chicken_free: {
        name: 'Free-Range Chicken',
        salary: 50,
        educationRequired: 0,
        description: 'Living the good life, roaming free',
        icon: '🐔',
        unlockLevel: 0,
        category: 'secret',
        isChicken: true
    },
    chicken_caged: {
        name: 'Caged Chicken',
        salary: 20,
        educationRequired: 0,
        description: 'Locked in a cell, dreaming of freedom',
        icon: '🐓',
        unlockLevel: 0,
        category: 'secret',
        isChicken: true
    },
    chicken_wild: {
        name: 'Wild Chicken',
        salary: 100,
        educationRequired: 0,
        description: 'Living in the wilderness, free and fierce',
        icon: '🦅',
        unlockLevel: 0,
        category: 'secret',
        isChicken: true
    }
};

// Quest Templates
const questTemplates = {
    daily: [
        { id: 'play_game', title: 'Play a Game', description: 'Complete one life simulation', target: 1, reward: 5, type: 'gamesPlayed' },
        { id: 'reach_age_30', title: 'Reach Age 30', description: 'Live to at least age 30', target: 30, reward: 10, type: 'age' },
        { id: 'earn_money', title: 'Earn $1000', description: 'Accumulate at least $1000', target: 1000, reward: 8, type: 'money' },
        { id: 'happiness_high', title: 'Stay Happy', description: 'Reach 80+ happiness', target: 80, reward: 7, type: 'happiness' }
    ],
    weekly: [
        { id: 'play_3_games', title: 'Play 3 Games', description: 'Complete 3 life simulations', target: 3, reward: 20, type: 'gamesPlayed' },
        { id: 'reach_age_50', title: 'Reach Age 50', description: 'Live to at least age 50', target: 50, reward: 30, type: 'age' },
        { id: 'get_career', title: 'Get a Career', description: 'Achieve any career', target: 1, reward: 25, type: 'career' },
        { id: 'survive_hard', title: 'Survive on Hard', description: 'Complete a game on Hard difficulty', target: 1, reward: 35, type: 'hardMode' }
    ],
    monthly: [
        { id: 'play_10_games', title: 'Play 10 Games', description: 'Complete 10 life simulations', target: 10, reward: 50, type: 'gamesPlayed' },
        { id: 'reach_age_100', title: 'Live a Full Life', description: 'Reach age 100', target: 100, reward: 100, type: 'age' },
        { id: 'high_score', title: 'High Achiever', description: 'Score 5000+ points', target: 5000, reward: 75, type: 'score' },
        { id: 'impossible_survive', title: 'Impossible Challenge', description: 'Survive IMPOSSIBLE mode', target: 1, reward: 150, type: 'impossibleMode' }
    ]
};

// Redeem Codes
const validRedeemCodes = {
    'IAMADEVELOPERFORCHIKENGAMES': {
        name: 'Developer Mode',
        description: 'Unlocks Developer Mode with all careers available!',
        reward: () => {
            // Save current careers before enabling developer mode
            playerProgression.preDeveloperCareers = [...playerProgression.unlockedCareers];
            playerProgression.developerMode = true;

            // Unlock all careers
            Object.keys(careers).forEach(careerKey => {
                if (!playerProgression.unlockedCareers.includes(careerKey)) {
                    playerProgression.unlockedCareers.push(careerKey);
                }
            });
            saveProgression();
            updateUndevelopButton();
        }
    }
};

// Achievements - One for each career
const achievements = {
    retail: {
        name: 'First Job',
        description: 'Become a Retail Worker',
        icon: '🛒',
        powerup: 'small_boost',
        powerupName: 'Small Boost',
        powerupDesc: '+10 to all stats instantly'
    },
    unemployed: {
        name: 'Down on Luck',
        description: 'End up Unemployed',
        icon: '💤',
        powerup: 'restart',
        powerupName: 'Second Chance',
        powerupDesc: 'Restore 50 health and happiness'
    },
    teacher: {
        name: 'Educator',
        description: 'Become a Teacher',
        icon: '👨‍🏫',
        powerup: 'knowledge',
        powerupName: 'Knowledge Boost',
        powerupDesc: '+30 Education permanently'
    },
    artist: {
        name: 'Creative Soul',
        description: 'Become an Artist',
        icon: '🎨',
        powerup: 'happiness_boost',
        powerupName: 'Happiness Boost',
        powerupDesc: '+50 Happiness instantly'
    },
    nurse: {
        name: 'Caregiver',
        description: 'Become a Nurse',
        icon: '👩‍⚕️',
        powerup: 'health_boost',
        powerupName: 'Health Boost',
        powerupDesc: '+50 Health instantly'
    },
    engineer: {
        name: 'Problem Solver',
        description: 'Become an Engineer',
        icon: '👷',
        powerup: 'double_income',
        powerupName: 'Double Income',
        powerupDesc: 'Double your income for 10 years'
    },
    athlete: {
        name: 'Champion',
        description: 'Become a Professional Athlete',
        icon: '🏃',
        powerup: 'vitality',
        powerupName: 'Vitality',
        powerupDesc: 'Slower health decay for rest of life'
    },
    doctor: {
        name: 'Medical Expert',
        description: 'Become a Doctor',
        icon: '👨‍⚕️',
        powerup: 'immunity',
        powerupName: 'Immunity',
        powerupDesc: 'Prevent next 3 negative health events'
    },
    lawyer: {
        name: 'Legal Eagle',
        description: 'Become a Lawyer',
        icon: '⚖️',
        powerup: 'protection',
        powerupName: 'Legal Protection',
        powerupDesc: 'Prevent next negative event'
    },
    business: {
        name: 'Entrepreneur',
        description: 'Become a Business Owner',
        icon: '💼',
        powerup: 'wealth',
        powerupName: 'Instant Wealth',
        powerupDesc: '+$5000 instantly'
    },
    scientist: {
        name: 'Researcher',
        description: 'Become a Scientist',
        icon: '🔬',
        powerup: 'age_slow',
        powerupName: 'Age Slower',
        powerupDesc: 'Age 50% slower for 20 years'
    },
    celebrity: {
        name: 'Famous',
        description: 'Become a Celebrity',
        icon: '🎬',
        powerup: 'social_master',
        powerupName: 'Social Master',
        powerupDesc: '+50 Social and maintain it'
    },
    politician: {
        name: 'Public Servant',
        description: 'Become a Politician',
        icon: '🏛️',
        powerup: 'influence',
        powerupName: 'Influence',
        powerupDesc: 'Better random event outcomes'
    },
    astronaut: {
        name: 'Space Explorer',
        description: 'Become an Astronaut',
        icon: '🚀',
        powerup: 'cosmic_luck',
        powerupName: 'Cosmic Luck',
        powerupDesc: 'Extremely good luck for 15 years'
    },
    ceo: {
        name: 'Corporate Leader',
        description: 'Become a CEO',
        icon: '💰',
        powerup: 'mega_wealth',
        powerupName: 'Mega Wealth',
        powerupDesc: '+$20000 and triple income'
    },
    inventor: {
        name: 'Innovator',
        description: 'Become an Inventor',
        icon: '💡',
        powerup: 'time_machine',
        powerupName: 'Time Machine',
        powerupDesc: 'Reverse age by 10 years'
    },
    president: {
        name: 'World Leader',
        description: 'Become President',
        icon: '🎖️',
        powerup: 'god_mode',
        powerupName: 'God Mode',
        powerupDesc: 'All stats set to 100 for 20 years'
    }
};

// Expanded Activities - Much slower progression
const activities = {
    baby: [
        {
            id: 'cry',
            name: '👶 Cry for Attention',
            description: 'Express your needs',
            progress: 3,
            effects: { happiness: 3, health: 2 },
            oneTime: false
        },
        {
            id: 'sleep',
            name: '😴 Sleep',
            description: 'Rest and grow',
            progress: 4,
            effects: { health: 5 },
            oneTime: false
        },
        {
            id: 'play',
            name: '🎯 Play with Toys',
            description: 'Develop coordination',
            progress: 5,
            effects: { happiness: 5, social: 1 },
            oneTime: false
        },
        {
            id: 'babble',
            name: '🗣️ Babble and Learn Words',
            description: 'Early language development',
            progress: 4,
            effects: { education: 2, happiness: 3 },
            oneTime: false
        }
    ],
    child: [
        {
            id: 'study',
            name: '📚 Study Hard',
            description: 'Focus on education',
            progress: 2,
            effects: { education: 8, happiness: -3, social: -1, health: -1 },
            oneTime: false
        },
        {
            id: 'play_sports',
            name: '⚽ Play Sports',
            description: 'Stay active and social',
            progress: 2,
            effects: { health: 5, social: 5, happiness: 6, education: -2 },
            oneTime: false
        },
        {
            id: 'make_friends',
            name: '👫 Make Friends',
            description: 'Build social connections',
            progress: 2,
            effects: { social: 10, happiness: 8, education: -1 },
            oneTime: false
        },
        {
            id: 'video_games',
            name: '🎮 Play Video Games',
            description: 'Have fun but learn less',
            progress: 1.5,
            effects: { happiness: 12, education: -4, health: -2, social: -3 },
            oneTime: false
        },
        {
            id: 'reading',
            name: '📖 Read Books',
            description: 'Expand your knowledge',
            progress: 2,
            effects: { education: 12, happiness: 5, social: -2 },
            oneTime: false
        },
        {
            id: 'help_parents',
            name: '🏠 Help Parents',
            description: 'Do chores and be responsible',
            progress: 1.5,
            effects: { social: 3, happiness: 2, money: 10 },
            oneTime: false
        },
        {
            id: 'skip_homework',
            name: '🎭 Skip Homework',
            description: 'Rebel a little',
            progress: 1,
            effects: { happiness: 10, education: -8, social: 5 },
            oneTime: false
        }
    ],
    teen: [
        {
            id: 'study_hard',
            name: '📖 Study for College',
            description: 'Prepare for higher education',
            progress: 2,
            effects: { education: 12, happiness: -8, social: -4, health: -2 },
            oneTime: false,
            choice: 'academic'
        },
        {
            id: 'part_time_job',
            name: '💼 Get Part-Time Job',
            description: 'Earn money and experience',
            progress: 2.5,
            effects: { money: 40, education: -2, social: 3, health: -1 },
            oneTime: false,
            choice: 'worker'
        },
        {
            id: 'party',
            name: '🎉 Go to Parties',
            description: 'Socialize and have fun',
            progress: 1.5,
            effects: { social: 12, happiness: 12, education: -6, money: -25, health: -3 },
            oneTime: false,
            choice: 'social'
        },
        {
            id: 'creative',
            name: '🎨 Pursue Creative Hobbies',
            description: 'Develop artistic skills',
            progress: 2,
            effects: { happiness: 10, social: 4, education: 4 },
            oneTime: false,
            choice: 'creative'
        },
        {
            id: 'sports_serious',
            name: '🏆 Train Seriously in Sports',
            description: 'Aim for athletic career',
            progress: 2.5,
            effects: { health: 12, happiness: 8, education: -8, social: 6 },
            oneTime: false,
            choice: 'athletic'
        },
        {
            id: 'volunteer',
            name: '🤝 Volunteer Work',
            description: 'Help the community',
            progress: 2,
            effects: { happiness: 8, social: 8, education: 3 },
            oneTime: false
        },
        {
            id: 'dating',
            name: '💕 Start Dating',
            description: 'Romantic relationships',
            progress: 1.5,
            effects: { social: 10, happiness: 15, money: -30, education: -3 },
            oneTime: false,
            requirement: { social: 20 }
        },
        {
            id: 'drugs',
            name: '🚬 Experiment with Drugs',
            description: 'Dangerous but thrilling',
            progress: 1,
            effects: { happiness: 20, health: -15, education: -10, social: 5, money: -50 },
            oneTime: false,
            choice: 'addict'
        },
        {
            id: 'learn_skill',
            name: '💻 Learn Programming',
            description: 'Future career skill',
            progress: 2,
            effects: { education: 15, happiness: -5, social: -5 },
            oneTime: false,
            choice: 'tech'
        }
    ],
    adult: [
        {
            id: 'work_career',
            name: '💼 Work Your Career',
            description: 'Earn income and advance',
            progress: 1,
            effects: { money: 0, happiness: -3, health: -1 },
            oneTime: false,
            requirement: { career: true }
        },
        {
            id: 'overtime',
            name: '⏰ Work Overtime',
            description: 'Extra money but exhausting',
            progress: 0.5,
            effects: { money: 80, happiness: -10, health: -5, social: -5 },
            oneTime: false,
            requirement: { career: true }
        },
        {
            id: 'get_married',
            name: '💒 Get Married',
            description: 'Start a committed relationship',
            progress: 3,
            effects: { happiness: 30, money: -500, social: 15 },
            oneTime: true,
            choice: 'married',
            requirement: { social: 30 }
        },
        {
            id: 'have_kids',
            name: '👶 Have Children',
            description: 'Start a family (adds responsibilities!)',
            progress: 4,
            effects: { happiness: 35, money: -1000 },
            oneTime: true,
            choice: 'parent',
            requirement: { married: true }
        },
        {
            id: 'buy_house',
            name: '🏠 Buy a House',
            description: 'Major investment',
            progress: 5,
            effects: { happiness: 20, money: -3000 },
            oneTime: true,
            choice: 'homeowner',
            requirement: { money: 3000 }
        },
        {
            id: 'travel',
            name: '✈️ Travel the World',
            description: 'Experience new cultures',
            progress: 2,
            effects: { happiness: 18, money: -400, social: 8, health: 5 },
            oneTime: false,
            requirement: { money: 400 }
        },
        {
            id: 'start_business',
            name: '💡 Start a Business',
            description: 'Entrepreneurial venture',
            progress: 6,
            effects: { money: -2000, happiness: -15, health: -8 },
            oneTime: true,
            choice: 'entrepreneur',
            requirement: { money: 2000 }
        },
        {
            id: 'invest',
            name: '📈 Invest in Stocks',
            description: 'Risky financial move',
            progress: 1,
            effects: { money: -300, happiness: -5 },
            oneTime: false,
            requirement: { money: 300 }
        },
        {
            id: 'gym',
            name: '🏋️ Go to Gym',
            description: 'Stay healthy',
            progress: 0.5,
            effects: { health: 8, happiness: 5, money: -20 },
            oneTime: false
        },
        {
            id: 'therapy',
            name: '🧘 See Therapist',
            description: 'Mental health care',
            progress: 0.5,
            effects: { happiness: 15, health: 5, money: -100 },
            oneTime: false,
            requirement: { money: 100 }
        },
        {
            id: 'affair',
            name: '💔 Have an Affair',
            description: 'Risky and immoral',
            progress: 1,
            effects: { happiness: 25, social: -20, health: -5 },
            oneTime: false,
            choice: 'cheater',
            requirement: { married: true }
        },
        {
            id: 'divorce',
            name: '💔 Get Divorced',
            description: 'End the marriage',
            progress: 3,
            effects: { happiness: -40, money: -2000, social: -15 },
            oneTime: true,
            choice: 'divorced',
            requirement: { married: true }
        },
        {
            id: 'advanced_degree',
            name: '🎓 Get Advanced Degree',
            description: 'Masters or PhD',
            progress: 4,
            effects: { education: 20, money: -5000, happiness: -10, health: -5 },
            oneTime: true,
            choice: 'scholar',
            requirement: { money: 5000, education: 60 }
        }
    ],
    senior: [
        {
            id: 'retire',
            name: '🏖️ Enjoy Retirement',
            description: 'Relax and reflect',
            progress: 2,
            effects: { happiness: 12, health: 3, money: 80 },
            oneTime: false
        },
        {
            id: 'grandkids',
            name: '👴 Spend Time with Grandkids',
            description: 'Family time',
            progress: 2,
            effects: { happiness: 18, health: 2 },
            oneTime: false,
            requirement: { parent: true }
        },
        {
            id: 'volunteer',
            name: '🤝 Volunteer Work',
            description: 'Give back to community',
            progress: 2,
            effects: { happiness: 12, social: 8 },
            oneTime: false
        },
        {
            id: 'hobbies',
            name: '🎣 Pursue Hobbies',
            description: 'Enjoy your interests',
            progress: 1.5,
            effects: { happiness: 10, health: 2 },
            oneTime: false
        },
        {
            id: 'medical_care',
            name: '🏥 Medical Checkups',
            description: 'Stay healthy longer',
            progress: 1,
            effects: { health: 10, money: -150 },
            oneTime: false,
            requirement: { money: 150 }
        },
        {
            id: 'write_memoir',
            name: '📝 Write Memoir',
            description: 'Document your life',
            progress: 3,
            effects: { happiness: 15, money: 100, social: 5 },
            oneTime: true
        },
        {
            id: 'medications',
            name: '💊 Take Medications',
            description: 'Manage health conditions',
            progress: 0.5,
            effects: { health: 8, money: -100 },
            oneTime: false,
            requirement: { money: 100 }
        }
    ],
    end: [
        {
            id: 'reflect',
            name: '🌟 Reflect on Life',
            description: 'Your journey ends',
            progress: 0,
            effects: {},
            oneTime: false
        }
    ]
};

// Chicken Life Stages Configuration
const chickenLifeStages = {
    chick: { name: 'Chick', minAge: 0, maxAge: 0.5, nextStage: 'young' },
    young: { name: 'Young Chicken', minAge: 0.5, maxAge: 2, nextStage: 'adult' },
    adult: { name: 'Adult Chicken', minAge: 2, maxAge: 8, nextStage: 'senior' },
    senior: { name: 'Old Chicken', minAge: 8, maxAge: 15, nextStage: 'end' },
    end: { name: 'End of Life', minAge: 15, maxAge: 15, nextStage: null }
};

// Chicken Activities
const chickenActivities = {
    chick: [
        {
            id: 'peep',
            name: '🐣 Peep for Food',
            description: 'Call for your mother',
            progress: 2,
            effects: { happiness: 5, health: 3 },
            oneTime: false
        },
        {
            id: 'hide_warmth',
            name: '🪺 Hide Under Mother',
            description: 'Stay warm and safe',
            progress: 3,
            effects: { health: 8, happiness: 4 },
            oneTime: false
        },
        {
            id: 'explore_coop',
            name: '👀 Explore the Coop',
            description: 'Discover your world',
            progress: 4,
            effects: { happiness: 6, education: 2, social: 1 },
            oneTime: false
        },
        {
            id: 'sleep_chick',
            name: '😴 Sleep',
            description: 'Rest and grow',
            progress: 5,
            effects: { health: 10 },
            oneTime: false
        }
    ],
    young: [
        {
            id: 'peck_ground',
            name: '🌾 Peck at the Ground',
            description: 'Search for seeds and bugs',
            progress: 2,
            effects: { health: 5, happiness: 6, education: 3 },
            oneTime: false
        },
        {
            id: 'practice_crow',
            name: '🐓 Practice Crowing',
            description: 'Find your voice',
            progress: 2,
            effects: { social: 8, happiness: 8 },
            oneTime: false
        },
        {
            id: 'dustbath',
            name: '💨 Take a Dust Bath',
            description: 'Clean your feathers',
            progress: 1.5,
            effects: { health: 8, happiness: 10 },
            oneTime: false
        },
        {
            id: 'chase_bugs',
            name: '🦗 Chase Bugs',
            description: 'Hunt for tasty insects',
            progress: 2,
            effects: { happiness: 7, health: 4, education: 5 },
            oneTime: false
        },
        {
            id: 'socialize_flock',
            name: '🐔 Socialize with Flock',
            description: 'Build relationships',
            progress: 2,
            effects: { social: 12, happiness: 9 },
            oneTime: false
        },
        {
            id: 'learn_pecking_order',
            name: '⚡ Learn Pecking Order',
            description: 'Understand hierarchy',
            progress: 3,
            effects: { education: 10, social: 5, happiness: -3 },
            oneTime: false
        }
    ],
    adult: [
        {
            id: 'lay_eggs',
            name: '🥚 Lay Eggs',
            description: 'Produce eggs (earn money)',
            progress: 1,
            effects: { money: 5, health: -2, happiness: 5 },
            oneTime: false
        },
        {
            id: 'forage',
            name: '🌿 Forage for Food',
            description: 'Find your own meals',
            progress: 1.5,
            effects: { health: 6, happiness: 7, education: 3 },
            oneTime: false
        },
        {
            id: 'defend_territory',
            name: '⚔️ Defend Territory',
            description: 'Protect your space',
            progress: 1,
            effects: { social: -5, happiness: 8, health: -3 },
            oneTime: false
        },
        {
            id: 'sunbathe',
            name: '☀️ Sunbathe',
            description: 'Soak up the rays',
            progress: 0.5,
            effects: { happiness: 12, health: 8 },
            oneTime: false
        },
        {
            id: 'roost_high',
            name: '🪹 Roost on High Perch',
            description: 'Claim the best spot',
            progress: 1,
            effects: { happiness: 10, social: 8 },
            oneTime: false
        },
        {
            id: 'teach_chicks',
            name: '🐣 Teach Chicks',
            description: 'Share your wisdom',
            progress: 2,
            effects: { happiness: 15, social: 10, education: 5 },
            oneTime: false
        },
        {
            id: 'escape_attempt',
            name: '🏃 Attempt Escape',
            description: 'Try to break free (risky!)',
            progress: 3,
            effects: { happiness: 20, health: -15, social: -10 },
            oneTime: false
        },
        {
            id: 'bully_weak',
            name: '😈 Bully Weaker Chickens',
            description: 'Assert dominance',
            progress: 0.5,
            effects: { happiness: 8, social: -15 },
            oneTime: false
        }
    ],
    senior: [
        {
            id: 'rest_nest',
            name: '🪺 Rest in Nest',
            description: 'Take it easy',
            progress: 1,
            effects: { health: 10, happiness: 8 },
            oneTime: false
        },
        {
            id: 'wise_cluck',
            name: '🧙 Share Wisdom',
            description: 'Guide younger chickens',
            progress: 1.5,
            effects: { happiness: 12, social: 10, education: 5 },
            oneTime: false
        },
        {
            id: 'enjoy_feed',
            name: '🌽 Enjoy Premium Feed',
            description: 'Savor the good food',
            progress: 0.5,
            effects: { happiness: 10, health: 5 },
            oneTime: false
        },
        {
            id: 'reminisce',
            name: '💭 Reminisce',
            description: 'Think about your chicken life',
            progress: 1,
            effects: { happiness: 8 },
            oneTime: false
        }
    ],
    end: [
        {
            id: 'final_cluck',
            name: '🌟 Final Cluck',
            description: 'Your journey ends',
            progress: 0,
            effects: {},
            oneTime: false
        }
    ]
};

// Random Tragic Events
const tragicEvents = [
    {
        id: 'pet_death',
        name: '😢 Your pet passed away',
        effects: { happiness: -20, health: -5 },
        minAge: 5,
        maxAge: 80,
        chance: 0.03
    },
    {
        id: 'friend_betrayal',
        name: '💔 A close friend betrayed you',
        effects: { happiness: -15, social: -15 },
        minAge: 13,
        maxAge: 60,
        chance: 0.02
    },
    {
        id: 'job_loss',
        name: '📉 You lost your job',
        effects: { happiness: -25, money: -500, social: -10 },
        minAge: 20,
        maxAge: 64,
        requirement: { career: true },
        chance: 0.025
    },
    {
        id: 'illness',
        name: '🤒 You got seriously ill',
        effects: { health: -25, happiness: -20, money: -800 },
        minAge: 10,
        maxAge: 90,
        chance: 0.03
    },
    {
        id: 'accident',
        name: '🚗 Car accident',
        effects: { health: -30, happiness: -15, money: -1000 },
        minAge: 16,
        maxAge: 80,
        chance: 0.02
    },
    {
        id: 'robbery',
        name: '🦹 You were robbed',
        effects: { money: -1500, happiness: -20, health: -10 },
        minAge: 16,
        maxAge: 70,
        chance: 0.015
    },
    {
        id: 'parent_death',
        name: '⚰️ A parent passed away',
        effects: { happiness: -35, health: -10, social: -10 },
        minAge: 25,
        maxAge: 70,
        chance: 0.02
    },
    {
        id: 'breakup',
        name: '💔 Painful breakup',
        effects: { happiness: -25, social: -10, health: -5 },
        minAge: 15,
        maxAge: 50,
        chance: 0.025
    },
    {
        id: 'depression',
        name: '😔 Depression episode',
        effects: { happiness: -30, health: -15, social: -15 },
        minAge: 15,
        maxAge: 80,
        chance: 0.025
    },
    {
        id: 'fire',
        name: '🔥 House fire',
        effects: { money: -2000, happiness: -25, health: -10 },
        minAge: 20,
        maxAge: 80,
        requirement: { homeowner: true },
        chance: 0.01
    },
    {
        id: 'lawsuit',
        name: '⚖️ You got sued',
        effects: { money: -3000, happiness: -20, social: -15 },
        minAge: 25,
        maxAge: 70,
        chance: 0.015
    },
    {
        id: 'child_trouble',
        name: '👮 Your child got in trouble',
        effects: { happiness: -30, money: -1000, social: -10 },
        minAge: 30,
        maxAge: 65,
        requirement: { parent: true },
        chance: 0.02
    }
];

// Survival Events for Impossible Mode
const survivalEvents = [
    {
        id: 'car_accident',
        name: '🚗 Car Accident!',
        icon: '🚗',
        minAge: 16,
        alertTime: 3,
        minigame: 'roadCross',
        deathMessage: 'hit by a car'
    },
    {
        id: 'heart_attack',
        name: '💔 Heart Attack!',
        icon: '💔',
        minAge: 30,
        alertTime: 2.5,
        minigame: 'buttonMash',
        deathMessage: 'a sudden heart attack'
    },
    {
        id: 'falling_object',
        name: '🧱 Falling Object!',
        icon: '🧱',
        minAge: 10,
        alertTime: 2,
        minigame: 'sequence',
        deathMessage: 'a falling object'
    },
    {
        id: 'choking',
        name: '🍖 Choking!',
        icon: '🍖',
        minAge: 5,
        alertTime: 2,
        minigame: 'buttonMash',
        deathMessage: 'choking'
    },
    {
        id: 'drowning',
        name: '🌊 Drowning!',
        icon: '🌊',
        minAge: 5,
        alertTime: 2.5,
        minigame: 'buttonMash',
        deathMessage: 'drowning'
    },
    {
        id: 'fire',
        name: '🔥 Fire!',
        icon: '🔥',
        minAge: 1,
        alertTime: 3,
        minigame: 'roadCross',
        deathMessage: 'a fire'
    },
    {
        id: 'poisoning',
        name: '☠️ Poisoning!',
        icon: '☠️',
        minAge: 10,
        alertTime: 2,
        minigame: 'sequence',
        deathMessage: 'poisoning'
    },
    {
        id: 'electrocution',
        name: '⚡ Electrocution!',
        icon: '⚡',
        minAge: 5,
        alertTime: 2,
        minigame: 'sequence',
        deathMessage: 'electrocution'
    }
];

// Impossible Mode State
let impossibleModeState = {
    lastActionTime: Date.now(),
    boredomTimer: null,
    survivalTimer: null,
    currentMinigame: null,
    minigameActive: false
};

// Responsibility types
const responsibilityTypes = {
    child_care: {
        name: '👶 Take Care of Children',
        description: 'Feed, play, and nurture',
        urgent: false,
        effects: { happiness: 8, money: -40 },
        neglectPenalty: { happiness: -35, health: -12 },
        frequency: 'often'
    },
    house_maintenance: {
        name: '🔧 Maintain House',
        description: 'Repairs and upkeep',
        urgent: false,
        effects: { money: -100, happiness: 4 },
        neglectPenalty: { happiness: -18, money: -400 },
        frequency: 'sometimes'
    },
    spouse_time: {
        name: '💑 Spend Time with Spouse',
        description: 'Maintain relationship',
        urgent: false,
        effects: { happiness: 12 },
        neglectPenalty: { happiness: -30, social: -12 },
        frequency: 'often'
    },
    business_work: {
        name: '💼 Manage Your Business',
        description: 'Keep business running',
        urgent: false,
        effects: { money: 250, health: -4 },
        neglectPenalty: { money: -600, happiness: -25 },
        frequency: 'always'
    },
    elderly_parent: {
        name: '👵 Care for Elderly Parents',
        description: 'Help aging parents',
        urgent: false,
        effects: { happiness: 8, money: -70, health: -4 },
        neglectPenalty: { happiness: -45 },
        frequency: 'sometimes'
    }
};

// Shop Items
const shopItems = [
    { id: 'education', name: '📚 Private Tutoring', description: 'Boost education faster', cost: 250, effects: { education: 20 }, stage: 'child' },
    { id: 'gym', name: '🏋️ Gym Membership', description: 'Improve health', cost: 200, effects: { health: 25 }, stage: 'all' },
    { id: 'therapy', name: '🧘 Therapy Sessions', description: 'Boost happiness', cost: 400, effects: { happiness: 35 }, stage: 'all' },
    { id: 'laptop', name: '💻 Laptop', description: 'Better education/career', cost: 600, effects: { education: 15 }, stage: 'teen' },
    { id: 'car', name: '🚗 Car', description: 'Convenience and happiness', cost: 2000, effects: { happiness: 25 }, stage: 'adult' },
    { id: 'nanny', name: '👩 Nanny Service', description: 'Reduce child care burden', cost: 1200, effects: { happiness: 18 }, stage: 'adult', requirement: { parent: true } },
    { id: 'insurance', name: '🏥 Health Insurance', description: 'Protection from health disasters', cost: 1000, effects: { health: 20 }, stage: 'adult' },
    { id: 'vacation', name: '🏝️ Vacation Package', description: 'Recharge and relax', cost: 1500, effects: { happiness: 30, health: 15 }, stage: 'adult' }
];

let responsibilityTimers = {};

// Initialize the game
function initGame() {
    updateUI();
    renderActivities();
    renderShop();
    renderResponsibilities();
    addEvent('🎉 Welcome to Get a Life! Your choices shape your destiny...', 'milestone');
    startResponsibilitySystem();
    startRandomEventSystem();
    initSettings();

    // Start impossible mode if selected
    if (gameState.difficulty === 'impossible') {
        startImpossibleMode();
    }
}

// Impossible Mode Systems
function startImpossibleMode() {
    impossibleModeState.lastActionTime = Date.now();

    // Start boredom timer
    startBoredomSystem();

    // Start survival events
    startSurvivalEventSystem();

    addEvent('⚠️ IMPOSSIBLE MODE ACTIVATED! Stay active or die of boredom!', 'negative');
}

function startBoredomSystem() {
    impossibleModeState.boredomTimer = setInterval(() => {
        if (!gameState.isAlive || gameState.difficulty !== 'impossible') return;

        const timeSinceAction = Date.now() - impossibleModeState.lastActionTime;
        const boredomThreshold = 8000; // 8 seconds of inactivity

        if (timeSinceAction > boredomThreshold) {
            // Start draining stats
            const drainAmount = 2;
            gameState.happiness = Math.max(0, gameState.happiness - drainAmount);
            gameState.health = Math.max(0, gameState.health - drainAmount);

            if (timeSinceAction > boredomThreshold + 2000 && Math.random() < 0.3) {
                addEvent('💀 Dying of boredom... DO SOMETHING!', 'negative');
            }

            updateUI();
        }
    }, 1000);
}

function startSurvivalEventSystem() {
    impossibleModeState.survivalTimer = setInterval(() => {
        if (!gameState.isAlive || gameState.difficulty !== 'impossible' || impossibleModeState.minigameActive) return;

        // Random survival event every 10-20 seconds
        const randomDelay = Math.random() * 10000 + 10000;

        if (Math.random() < 0.1) { // 10% chance per check
            triggerSurvivalEvent();
        }
    }, 3000);
}

function triggerSurvivalEvent() {
    if (impossibleModeState.minigameActive) return;

    // Filter events by age
    const validEvents = survivalEvents.filter(e => gameState.age >= e.minAge);
    if (validEvents.length === 0) return;

    const event = validEvents[Math.floor(Math.random() * validEvents.length)];
    impossibleModeState.currentEvent = event;

    showSurvivalAlert(event);
}

function showSurvivalAlert(event) {
    const alert = document.getElementById('survival-alert');
    const text = document.getElementById('survival-alert-text');
    const timer = document.getElementById('survival-alert-timer');

    text.textContent = event.name;
    alert.classList.add('active');

    let timeLeft = event.alertTime;
    timer.textContent = timeLeft.toFixed(1);

    const countdown = setInterval(() => {
        timeLeft -= 0.1;
        timer.textContent = timeLeft.toFixed(1);

        if (timeLeft <= 0) {
            clearInterval(countdown);
            alert.classList.remove('active');
            // Player didn't click in time - instant death
            gameState.isAlive = false;
            addEvent(`💀 You were killed by ${event.deathMessage}!`, 'negative');
            setTimeout(() => {
                showGameOverScreen(event.deathMessage, calculateScore());
            }, 500);
        }
    }, 100);

    // Click handler
    const alertContent = alert.querySelector('.survival-alert-content');
    const clickHandler = () => {
        clearInterval(countdown);
        alert.classList.remove('active');
        alertContent.removeEventListener('click', clickHandler);
        startMinigame(event);
    };
    alertContent.addEventListener('click', clickHandler);
}

function startMinigame(event) {
    impossibleModeState.minigameActive = true;
    const overlay = document.getElementById('minigame-overlay');
    const title = document.getElementById('minigame-title');
    const area = document.getElementById('minigame-area');

    title.textContent = `Survive: ${event.name}`;
    overlay.classList.add('active');

    // Start the appropriate minigame
    switch(event.minigame) {
        case 'roadCross':
            startRoadCrossGame(event);
            break;
        case 'buttonMash':
            startButtonMashGame(event);
            break;
        case 'sequence':
            startSequenceGame(event);
            break;
    }
}

function startRoadCrossGame(event) {
    const area = document.getElementById('minigame-area');
    const instructions = event.id === 'fire' ?
        '<div class="minigame-instructions">🔥 ESCAPE THE FIRE! Use ↑/W to move UP and reach the safe zone! ↓/S to move DOWN. Avoid obstacles!</div>' :
        '<div class="minigame-instructions">Use ↑ (UP Arrow) or W to move UP! Use ↓ (DOWN Arrow) or S to move DOWN. Reach the top to survive!</div>';
    area.innerHTML = `${instructions}<div class="road-game"><div class="road-line"></div></div>`;
    const game = area.querySelector('.road-game');

    // Create player
    const player = document.createElement('div');
    player.className = 'player-char';
    player.textContent = '🚶';
    player.style.left = '50%';
    player.style.bottom = '10px';
    game.appendChild(player);

    let playerBottom = 10;
    let gameActive = true;
    let timeLeft = 10;

    // Keyboard controls
    const movePlayer = (e) => {
        if (!gameActive) return;
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            playerBottom = playerBottom + 40;
            if (playerBottom > 380) playerBottom = 380;
            player.style.bottom = playerBottom + 'px';

            // Check win condition
            if (playerBottom >= 350) {
                winMinigame();
            }
        }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            playerBottom = playerBottom - 40;
            if (playerBottom < 10) playerBottom = 10;
            player.style.bottom = playerBottom + 'px';
        }
    };
    document.addEventListener('keydown', movePlayer);

    // Spawn obstacles
    const obstacleInterval = setInterval(() => {
        if (!gameActive) return;

        const obstacle = document.createElement('div');
        obstacle.className = 'obstacle';
        obstacle.textContent = event.icon;
        obstacle.style.top = (Math.random() * 300 + 50) + 'px';
        obstacle.style.left = '100%';
        game.appendChild(obstacle);

        setTimeout(() => obstacle.remove(), 2000);
    }, 800);

    // Collision detection
    const collisionCheck = setInterval(() => {
        if (!gameActive) return;

        const obstacles = game.querySelectorAll('.obstacle');
        const playerRect = player.getBoundingClientRect();

        obstacles.forEach(obs => {
            const obsRect = obs.getBoundingClientRect();
            if (!(playerRect.right < obsRect.left ||
                  playerRect.left > obsRect.right ||
                  playerRect.bottom < obsRect.top ||
                  playerRect.top > obsRect.bottom)) {
                loseMinigame(event);
            }
        });
    }, 50);

    // Timer
    const timerInterval = setInterval(() => {
        if (!gameActive) return;
        timeLeft--;
        document.getElementById('minigame-timer').textContent = `Time: ${timeLeft}s`;

        if (timeLeft <= 0) {
            loseMinigame(event);
        }
    }, 1000);

    function winMinigame() {
        gameActive = false;
        clearInterval(obstacleInterval);
        clearInterval(collisionCheck);
        clearInterval(timerInterval);
        document.removeEventListener('keydown', movePlayer);
        endMinigame(true, event);
    }

    function loseMinigame(event) {
        gameActive = false;
        clearInterval(obstacleInterval);
        clearInterval(collisionCheck);
        clearInterval(timerInterval);
        document.removeEventListener('keydown', movePlayer);
        endMinigame(false, event);
    }
}

function startButtonMashGame(event) {
    const area = document.getElementById('minigame-area');
    area.innerHTML = `
        <div class="button-mash-game">
            <div class="mash-counter" id="mash-counter">0 / 50</div>
            <button class="mash-button" id="mash-btn">CLICK!</button>
        </div>
    `;

    let clicks = 0;
    const targetClicks = 50;
    let timeLeft = 8;
    let gameActive = true;

    const btn = document.getElementById('mash-btn');
    const counter = document.getElementById('mash-counter');

    btn.onclick = () => {
        if (!gameActive) return;
        clicks++;
        counter.textContent = `${clicks} / ${targetClicks}`;

        if (clicks >= targetClicks) {
            gameActive = false;
            clearInterval(timerInterval);
            endMinigame(true, event);
        }
    };

    const timerInterval = setInterval(() => {
        if (!gameActive) return;
        timeLeft--;
        document.getElementById('minigame-timer').textContent = `Time: ${timeLeft}s`;

        if (timeLeft <= 0) {
            gameActive = false;
            endMinigame(false, event);
        }
    }, 1000);
}

function startSequenceGame(event) {
    const area = document.getElementById('minigame-area');
    area.innerHTML = `
        <div class="sequence-game">
            <div class="sequence-display" id="sequence-display">Remember the sequence!</div>
            <div class="sequence-buttons">
                <button class="sequence-btn" data-num="1">1</button>
                <button class="sequence-btn" data-num="2">2</button>
                <button class="sequence-btn" data-num="3">3</button>
                <button class="sequence-btn" data-num="4">4</button>
                <button class="sequence-btn" data-num="5">5</button>
                <button class="sequence-btn" data-num="6">6</button>
            </div>
        </div>
    `;

    const display = document.getElementById('sequence-display');
    const buttons = document.querySelectorAll('.sequence-btn');
    let sequence = [];
    let playerSequence = [];
    let round = 0;
    let timeLeft = 15;
    let gameActive = true;
    let showingSequence = false;

    // Generate sequence of 6 numbers
    for (let i = 0; i < 6; i++) {
        sequence.push(Math.floor(Math.random() * 6) + 1);
    }

    // Show sequence
    showSequence();

    function showSequence() {
        showingSequence = true;
        display.textContent = 'Watch carefully!';
        let index = 0;

        const showNext = () => {
            if (index < sequence.length) {
                const num = sequence[index];
                const btn = document.querySelector(`[data-num="${num}"]`);
                btn.style.background = '#ffc107';

                setTimeout(() => {
                    btn.style.background = '';
                    index++;
                    setTimeout(showNext, 300);
                }, 500);
            } else {
                showingSequence = false;
                display.textContent = 'Now repeat it!';
            }
        };

        setTimeout(showNext, 1000);
    }

    buttons.forEach(btn => {
        btn.onclick = () => {
            if (!gameActive || showingSequence) return;

            const num = parseInt(btn.dataset.num);
            playerSequence.push(num);

            // Check if correct so far
            const currentIndex = playerSequence.length - 1;
            if (playerSequence[currentIndex] !== sequence[currentIndex]) {
                gameActive = false;
                clearInterval(timerInterval);
                endMinigame(false, event);
                return;
            }

            // Check if complete
            if (playerSequence.length === sequence.length) {
                gameActive = false;
                clearInterval(timerInterval);
                endMinigame(true, event);
            }
        };
    });

    const timerInterval = setInterval(() => {
        if (!gameActive) return;
        timeLeft--;
        document.getElementById('minigame-timer').textContent = `Time: ${timeLeft}s`;

        if (timeLeft <= 0) {
            gameActive = false;
            endMinigame(false, event);
        }
    }, 1000);
}

function endMinigame(success, event) {
    setTimeout(() => {
        const overlay = document.getElementById('minigame-overlay');
        overlay.classList.remove('active');
        impossibleModeState.minigameActive = false;

        if (success) {
            addEvent(`✅ Survived ${event.name}!`, 'positive');
            impossibleModeState.lastActionTime = Date.now();
        } else {
            gameState.isAlive = false;
            addEvent(`💀 You were killed by ${event.deathMessage}!`, 'negative');
            setTimeout(() => {
                showGameOverScreen(event.deathMessage, calculateScore());
            }, 500);
        }
    }, 500);
}

function resetAction() {
    if (gameState.difficulty === 'impossible') {
        impossibleModeState.lastActionTime = Date.now();
    }
}

function stopImpossibleMode() {
    if (impossibleModeState.boredomTimer) {
        clearInterval(impossibleModeState.boredomTimer);
        impossibleModeState.boredomTimer = null;
    }
    if (impossibleModeState.survivalTimer) {
        clearInterval(impossibleModeState.survivalTimer);
        impossibleModeState.survivalTimer = null;
    }
    impossibleModeState.minigameActive = false;

    // Hide any active alerts or minigames
    document.getElementById('survival-alert').classList.remove('active');
    document.getElementById('minigame-overlay').classList.remove('active');
}

// Settings System
function initSettings() {
    const settingsBtn = document.getElementById('settings-btn');
    const mainMenuBtn = document.getElementById('main-menu-btn');
    const undevelopBtn = document.getElementById('undevelop-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');
    const nightModeSelect = document.getElementById('night-mode-select');
    const themeSelect = document.getElementById('theme-select');
    const gameThemeSelect = document.getElementById('game-theme-select');

    // Load saved settings
    const savedNightMode = localStorage.getItem('nightMode') || 'off';
    const savedTheme = localStorage.getItem('gameTheme') || 'default';
    const savedGameTheme = localStorage.getItem('gameColorTheme') || 'default';

    nightModeSelect.value = savedNightMode;
    themeSelect.value = savedTheme;
    gameThemeSelect.value = savedGameTheme;

    applyNightMode(savedNightMode);
    applyTheme(savedTheme);
    applyGameTheme(savedGameTheme);

    // Settings button in game (only this one, main menu handled in initMenuHandlers)
    if (settingsBtn) {
        settingsBtn.onclick = () => {
            settingsModal.classList.add('active');
        };
    }

    // Main menu button in game
    if (mainMenuBtn) {
        mainMenuBtn.onclick = () => {
            if (confirm('Return to main menu? Your current progress will be lost.')) {
                showMainMenu();
            }
        };
    }

    // Undevelop button
    if (undevelopBtn) {
        undevelopBtn.onclick = () => {
            if (confirm('⚠️ Are you sure you want to disable Developer Mode? All developer-unlocked careers will be locked again!')) {
                undevelop();
            }
        };
    }

    closeSettings.onclick = () => {
        settingsModal.classList.remove('active');
    };

    settingsModal.onclick = (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove('active');
        }
    };

    nightModeSelect.onchange = () => {
        const nightMode = nightModeSelect.value;
        applyNightMode(nightMode);
        localStorage.setItem('nightMode', nightMode);
    };

    themeSelect.onchange = () => {
        const theme = themeSelect.value;
        applyTheme(theme);
        localStorage.setItem('gameTheme', theme);
    };

    gameThemeSelect.onchange = () => {
        const gameTheme = gameThemeSelect.value;
        applyGameTheme(gameTheme);
        localStorage.setItem('gameColorTheme', gameTheme);
    };
}

function applyNightMode(mode) {
    const body = document.body;
    if (mode === 'on') {
        body.classList.add('night-mode');
    } else {
        body.classList.remove('night-mode');
    }
}

function updateUndevelopButton() {
    const undevelopBtn = document.getElementById('undevelop-btn');
    if (undevelopBtn) {
        undevelopBtn.style.display = playerProgression.developerMode ? 'flex' : 'none';
    }
}

function undevelop() {
    // Restore pre-developer careers
    if (playerProgression.preDeveloperCareers.length > 0) {
        playerProgression.unlockedCareers = [...playerProgression.preDeveloperCareers];
    } else {
        // If no backup exists, reset to level-based careers
        playerProgression.unlockedCareers = ['retail', 'unemployed'];
        Object.keys(careers).forEach(careerKey => {
            const career = careers[careerKey];
            if (career.unlockLevel <= playerProgression.level) {
                if (!playerProgression.unlockedCareers.includes(careerKey)) {
                    playerProgression.unlockedCareers.push(careerKey);
                }
            }
        });
    }

    // Disable developer mode
    playerProgression.developerMode = false;

    // Remove the redeem code so it can be used again
    const codeIndex = playerProgression.redeemedCodes.indexOf('IAMADEVELOPERFORCHIKENGAMES');
    if (codeIndex > -1) {
        playerProgression.redeemedCodes.splice(codeIndex, 1);
    }

    // Clear preferred career if it's no longer unlocked
    if (playerProgression.preferredCareer && !playerProgression.unlockedCareers.includes(playerProgression.preferredCareer)) {
        playerProgression.preferredCareer = null;
    }

    saveProgression();
    updateUndevelopButton();

    alert('✅ Developer Mode disabled! Your account has been restored to its previous state.');
}

function applyTheme(theme) {
    const body = document.body;
    body.className = body.className.replace(/theme-\w+/g, '');
    if (theme !== 'default') {
        body.classList.add(`theme-${theme}`);
    }
}

function applyGameTheme(gameTheme) {
    const body = document.body;
    if (gameTheme === 'default') {
        body.removeAttribute('data-game-theme');
    } else {
        body.setAttribute('data-game-theme', gameTheme);
    }
}

// Update all UI elements
function updateUI() {
    if (!gameState.isAlive) return;

    document.getElementById('age').textContent = `${Math.floor(gameState.age)} years`;
    const stages = gameState.isChicken ? chickenLifeStages : lifeStages;
    document.getElementById('life-stage').textContent = stages[gameState.lifeStage].name;
    document.getElementById('money').textContent = `$${Math.max(0, gameState.money)}`;

    const happiness = Math.max(0, Math.min(100, gameState.happiness));
    const health = Math.max(0, Math.min(100, gameState.health));
    const education = Math.max(0, Math.min(100, gameState.education));
    const social = Math.max(0, Math.min(100, gameState.social));

    document.getElementById('happiness').textContent = happiness;
    document.getElementById('health').textContent = health;
    document.getElementById('education').textContent = education;
    document.getElementById('social').textContent = social;

    // Color code low stats
    const happinessEl = document.getElementById('happiness');
    const healthEl = document.getElementById('health');

    happinessEl.style.color = happiness < 30 ? '#dc3545' : happiness < 50 ? '#ffc107' : '#667eea';
    healthEl.style.color = health < 30 ? '#dc3545' : health < 50 ? '#ffc107' : '#667eea';

    if (gameState.career) {
        document.getElementById('career-stat').style.display = 'flex';
        document.getElementById('career').textContent = careers[gameState.career].name;
    }

    const progressPercent = Math.min(100, gameState.progress);
    document.getElementById('progress-fill').style.width = `${progressPercent}%`;
    document.getElementById('progress-text').textContent = `${progressPercent.toFixed(1)}%`;

    // Check for death
    checkDeath();
    checkLifeStageTransition();
}

// Death mechanics
function checkDeath() {
    if (gameState.happiness <= 0 || gameState.health <= 0) {
        gameState.isAlive = false;
        die();
    }
}

function die() {
    const cause = gameState.happiness <= 0 ? 'severe depression' : 'health failure';
    addEvent(`💀 You died from ${cause} at age ${Math.floor(gameState.age)}`, 'negative');

    const finalScore = calculateScore();

    // Update quest progress
    updateQuestProgress('daily');
    updateQuestProgress('weekly');
    updateQuestProgress('monthly');

    setTimeout(() => {
        showGameOverScreen(cause, finalScore);
    }, 1000);
}

function showGameOverScreen(cause, finalScore) {
    const screen = document.getElementById('game-over-screen');
    const statsDiv = document.getElementById('game-over-stats');

    const causeText = cause === 'severe depression' ? 'Severe Depression 😔' : 'Health Failure 🏥';
    const xpEarned = awardGameXP();

    statsDiv.innerHTML = `
        <div class="stat-row">
            <span class="stat-row-label">Cause of Death:</span>
            <span class="stat-row-value">${causeText}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Age:</span>
            <span class="stat-row-value">${Math.floor(gameState.age)} years</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Career:</span>
            <span class="stat-row-value">${gameState.career ? careers[gameState.career].name : 'None'}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Money:</span>
            <span class="stat-row-value">$${Math.max(0, gameState.money)}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Life Choices:</span>
            <span class="stat-row-value">${gameState.choices.length}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Difficulty:</span>
            <span class="stat-row-value">${difficultySettings[gameState.difficulty].name}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">XP Earned:</span>
            <span class="stat-row-value">+${xpEarned} XP</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Final Score:</span>
            <span class="stat-row-value">${finalScore}</span>
        </div>
    `;

    screen.classList.add('active');

    document.getElementById('game-over-restart').onclick = () => {
        screen.classList.remove('active');
        showMainMenu();
    };
}

// Random Event System
function startRandomEventSystem() {
    setInterval(() => {
        if (!gameState.isAlive) return;

        gameState.randomEventTimer++;

        // Check for random events every ~20 seconds
        if (gameState.randomEventTimer >= 4) {
            gameState.randomEventTimer = 0;
            checkForRandomEvent();
        }
    }, 5000);
}

function checkForRandomEvent() {
    const difficulty = difficultySettings[gameState.difficulty];

    tragicEvents.forEach(event => {
        // Check age requirement
        if (gameState.age < event.minAge || gameState.age > event.maxAge) return;

        // Check special requirements
        if (event.requirement) {
            if (event.requirement.career && !gameState.career) return;
            if (event.requirement.married && !gameState.choices.includes('married')) return;
            if (event.requirement.parent && !gameState.choices.includes('parent')) return;
            if (event.requirement.homeowner && !gameState.choices.includes('homeowner')) return;
        }

        // Random chance with difficulty multiplier
        const adjustedChance = event.chance * difficulty.eventChanceMultiplier;
        if (Math.random() < adjustedChance) {
            triggerRandomEvent(event);
        }
    });
}

function triggerRandomEvent(event) {
    addEvent(`⚠️ ${event.name}`, 'negative');

    const difficulty = difficultySettings[gameState.difficulty];

    Object.keys(event.effects).forEach(key => {
        let effectValue = event.effects[key];

        // Apply difficulty multipliers (events are always negative)
        if (key !== 'money' && effectValue < 0) {
            effectValue = Math.floor(effectValue * difficulty.negativeEffectsMultiplier);
        }

        if (key === 'money') {
            gameState.money += effectValue;
        } else {
            gameState[key] = Math.max(0, Math.min(100, (gameState[key] || 0) + effectValue));
        }
    });

    updateUI();
}

// Check if player should transition to next life stage
function checkLifeStageTransition() {
    const stages = gameState.isChicken ? chickenLifeStages : lifeStages;
    const currentStage = stages[gameState.lifeStage];

    if (gameState.progress >= 100 && currentStage.nextStage) {
        gameState.progress = 0;
        gameState.age = stages[currentStage.nextStage].minAge;
        gameState.lifeStage = currentStage.nextStage;

        addEvent(`🎂 You're now a ${stages[gameState.lifeStage].name}!`, 'milestone');

        // Natural health decline with age
        if (gameState.lifeStage === 'senior') {
            gameState.health = Math.max(60, gameState.health - 10);
        }

        // Check for career opportunities (only for chickens in adult stage, not humans)
        if (gameState.isChicken && gameState.lifeStage === 'adult' && !gameState.career) {
            determineCareer();
        } else if (!gameState.isChicken && gameState.lifeStage === 'adult' && !gameState.career) {
            determineCareer();
        }

        // Add age-based responsibilities
        if (gameState.lifeStage === 'senior' && gameState.choices.includes('parent')) {
            addResponsibility('elderly_parent');
        }

        if (gameState.lifeStage === 'end') {
            endGame();
        } else {
            renderActivities();
            renderShop();
        }
    }
}

// Determine career based on education and choices (only unlocked careers)
function determineCareer() {
    const edu = gameState.education;
    let careerChoice;
    const unlocked = playerProgression.unlockedCareers;
    const preferred = playerProgression.preferredCareer;

    // CHICKEN MODE: Random chicken career
    if (gameState.isChicken) {
        const chickenCareers = ['chicken_free', 'chicken_caged', 'chicken_wild'];
        const availableChicken = chickenCareers.filter(c => unlocked.includes(c));
        if (availableChicken.length > 0) {
            careerChoice = availableChicken[Math.floor(Math.random() * availableChicken.length)];
            gameState.career = careerChoice;
            gameState.careerLevel = 1;
            addEvent(`🐔 You became a ${careers[careerChoice].name}!`, 'milestone');
            unlockAchievement(careerChoice);
            return;
        }
    }

    // 70% chance to get preferred career if unlocked and meets requirements
    if (preferred && unlocked.includes(preferred) && Math.random() < 0.7) {
        const preferredCareer = careers[preferred];
        if (edu >= preferredCareer.educationRequired) {
            careerChoice = preferred;
            addEvent(`💼 You got your preferred career: ${preferredCareer.name}!`, 'milestone');
            gameState.career = careerChoice;
            gameState.careerLevel = 1;
            return;
        }
    }

    // Check if career is unlocked before assigning
    if (gameState.choices.includes('entrepreneur') && unlocked.includes('business')) {
        careerChoice = 'business';
    } else if (gameState.choices.includes('athletic') && gameState.health > 70 && unlocked.includes('athlete')) {
        careerChoice = 'athlete';
    } else if (gameState.choices.includes('creative') && unlocked.includes('artist')) {
        careerChoice = 'artist';
    } else if (gameState.choices.includes('tech') && edu >= 60 && unlocked.includes('engineer')) {
        careerChoice = 'engineer';
    } else if (edu >= 85 && unlocked.includes('lawyer')) {
        careerChoice = 'lawyer';
    } else if (edu >= 80 && unlocked.includes('doctor')) {
        careerChoice = 'doctor';
    } else if (edu >= 70 && unlocked.includes('engineer')) {
        careerChoice = 'engineer';
    } else if (edu >= 60 && unlocked.includes('nurse')) {
        careerChoice = 'nurse';
    } else if (edu >= 50 && unlocked.includes('teacher')) {
        careerChoice = 'teacher';
    } else if (edu >= 20) {
        careerChoice = 'retail';
    } else {
        careerChoice = 'unemployed';
    }

    // Addiction penalty
    if (gameState.choices.includes('addict')) {
        careerChoice = 'unemployed';
        addEvent('💔 Drug addiction ruined your career prospects', 'negative');
    }

    gameState.career = careerChoice;
    gameState.careerLevel = 1;
    addEvent(`💼 You became a ${careers[careerChoice].name}!`, 'milestone');

    // Unlock achievement for this career
    unlockAchievement(careerChoice);
}

// Render available activities
function renderActivities() {
    const container = document.getElementById('activities-container');
    container.innerHTML = '';

    const activitySet = gameState.isChicken ? chickenActivities : activities;
    const stageActivities = activitySet[gameState.lifeStage];

    stageActivities.forEach(activity => {
        if (activity.oneTime && gameState.choices.includes(activity.choice)) {
            return;
        }

        if (activity.requirement) {
            if (activity.requirement.career && !gameState.career) return;
            if (activity.requirement.married && !gameState.choices.includes('married')) return;
            if (activity.requirement.parent && !gameState.choices.includes('parent')) return;
            if (activity.requirement.money && gameState.money < activity.requirement.money) {
                // Show but disable
            }
            if (activity.requirement.social && gameState.social < activity.requirement.social) return;
            if (activity.requirement.education && gameState.education < activity.requirement.education) return;
        }

        const button = document.createElement('button');
        button.className = 'activity-btn';

        const canAfford = !activity.effects.money || gameState.money >= Math.abs(activity.effects.money);
        const meetsRequirements = !activity.requirement ||
            ((!activity.requirement.money || gameState.money >= activity.requirement.money) &&
             (!activity.requirement.social || gameState.social >= activity.requirement.social) &&
             (!activity.requirement.education || gameState.education >= activity.requirement.education));

        if (!canAfford || !meetsRequirements) {
            button.disabled = true;
        }

        let effectsText = [];
        if (activity.effects.education) effectsText.push(`Edu: ${activity.effects.education > 0 ? '+' : ''}${activity.effects.education}`);
        if (activity.effects.social) effectsText.push(`Social: ${activity.effects.social > 0 ? '+' : ''}${activity.effects.social}`);
        if (activity.effects.happiness) effectsText.push(`Happy: ${activity.effects.happiness > 0 ? '+' : ''}${activity.effects.happiness}`);
        if (activity.effects.health) effectsText.push(`Health: ${activity.effects.health > 0 ? '+' : ''}${activity.effects.health}`);
        if (activity.effects.money) effectsText.push(`Money: ${activity.effects.money > 0 ? '+' : ''}$${activity.effects.money}`);

        button.innerHTML = `
            <div class="activity-name">${activity.name}</div>
            <div class="activity-reward">${activity.description}</div>
            <div class="activity-reward">Progress: +${activity.progress}% | ${effectsText.join(' | ')}</div>
        `;

        button.onclick = () => doActivity(activity);
        container.appendChild(button);
    });
}

// Perform an activity
function doActivity(activity) {
    resetAction(); // Reset boredom timer for impossible mode

    gameState.progress += activity.progress;
    gameState.age += activity.progress / 20; // Slower aging

    const difficulty = difficultySettings[gameState.difficulty];

    Object.keys(activity.effects).forEach(key => {
        let effectValue = activity.effects[key];

        // Apply difficulty multipliers
        if (key !== 'money') {
            if (effectValue < 0) {
                // Negative effects are worse on harder difficulties
                effectValue = Math.floor(effectValue * difficulty.negativeEffectsMultiplier);
            } else {
                // Positive effects are better on easier difficulties
                effectValue = Math.floor(effectValue * difficulty.positiveEffectsMultiplier);
            }
        }

        if (key === 'money') {
            gameState.money += activity.effects[key];
        } else {
            gameState[key] = Math.max(0, Math.min(100, (gameState[key] || 0) + effectValue));
        }
    });

    if (activity.choice && !gameState.choices.includes(activity.choice)) {
        gameState.choices.push(activity.choice);
        handleChoiceConsequences(activity.choice);
    }

    // Career work with investment returns
    if (activity.id === 'work_career' && gameState.career) {
        const salary = careers[gameState.career].salary * (1 + gameState.careerLevel * 0.15);
        gameState.money += salary;
        gameState.careerLevel += 0.08;
        addEvent(`💼 Worked and earned $${Math.floor(salary)}`, 'positive');
    } else if (activity.id === 'invest') {
        // Random investment outcome
        const outcome = Math.random();
        if (outcome < 0.4) {
            const loss = Math.floor(Math.random() * 200) + 100;
            gameState.money -= loss;
            addEvent(`📉 Investment lost $${loss}`, 'negative');
        } else {
            const gain = Math.floor(Math.random() * 400) + 200;
            gameState.money += gain;
            addEvent(`📈 Investment gained $${gain}!`, 'positive');
        }
    } else {
        addEvent(`${activity.name}: +${activity.progress}% progress`, 'positive');
    }

    updateUI();
    renderActivities();
    renderShop();
}

// Handle consequences of major life choices
function handleChoiceConsequences(choice) {
    switch(choice) {
        case 'married':
            addResponsibility('spouse_time');
            addEvent('💒 You got married! New responsibility: Spend time with spouse', 'milestone');
            break;
        case 'parent':
            addResponsibility('child_care');
            addEvent('👶 You had children! New responsibility: Take care of children', 'milestone');
            break;
        case 'homeowner':
            addResponsibility('house_maintenance');
            addEvent('🏠 You bought a house! New responsibility: Maintain house', 'milestone');
            break;
        case 'entrepreneur':
            addResponsibility('business_work');
            addEvent('💡 You started a business! New responsibility: Manage business', 'milestone');
            break;
        case 'divorced':
            // Remove spouse responsibility
            const spouseIndex = gameState.responsibilities.indexOf('spouse_time');
            if (spouseIndex > -1) {
                gameState.responsibilities.splice(spouseIndex, 1);
            }
            // Remove married choice
            const marriedIndex = gameState.choices.indexOf('married');
            if (marriedIndex > -1) {
                gameState.choices.splice(marriedIndex, 1);
            }
            addEvent('💔 Divorced. Lost spouse responsibility but heavy emotional toll', 'negative');
            renderResponsibilities();
            break;
        case 'cheater':
            addEvent('💔 You had an affair. This may have consequences...', 'negative');
            // Chance of getting caught
            if (Math.random() < 0.3) {
                gameState.happiness -= 30;
                gameState.social -= 20;
                addEvent('😱 Your spouse found out about the affair!', 'negative');
            }
            break;
    }
}

// Add a responsibility
function addResponsibility(type) {
    if (!gameState.responsibilities.includes(type)) {
        gameState.responsibilities.push(type);
        renderResponsibilities();
    }
}

// Render responsibilities
function renderResponsibilities() {
    const container = document.getElementById('responsibilities-container');
    const info = document.getElementById('responsibilities-info');

    if (gameState.responsibilities.length === 0) {
        info.textContent = 'Make life choices to unlock responsibilities';
        container.innerHTML = '';
        return;
    }

    info.textContent = `You have ${gameState.responsibilities.length} responsibilities. Neglecting them has severe consequences!`;
    container.innerHTML = '';

    gameState.responsibilities.forEach(respType => {
        const resp = responsibilityTypes[respType];
        const button = document.createElement('button');
        button.className = 'responsibility-btn';

        const isUrgent = responsibilityTimers[respType] && responsibilityTimers[respType].urgent;
        if (isUrgent) {
            button.classList.add('urgent');
        }

        let effectsText = [];
        if (resp.effects.happiness) effectsText.push(`Happy: ${resp.effects.happiness > 0 ? '+' : ''}${resp.effects.happiness}`);
        if (resp.effects.money) effectsText.push(`Money: ${resp.effects.money > 0 ? '+' : ''}$${resp.effects.money}`);
        if (resp.effects.health) effectsText.push(`Health: ${resp.effects.health > 0 ? '+' : ''}${resp.effects.health}`);

        button.innerHTML = `
            <div class="activity-name">${resp.name} ${isUrgent ? '⚠️ URGENT' : ''}</div>
            <div class="activity-reward">${resp.description}</div>
            <div class="activity-reward">${effectsText.join(' | ')}</div>
        `;

        button.onclick = () => fulfillResponsibility(respType);
        container.appendChild(button);
    });
}

// Fulfill a responsibility
function fulfillResponsibility(type) {
    resetAction(); // Reset boredom timer for impossible mode

    const resp = responsibilityTypes[type];

    Object.keys(resp.effects).forEach(key => {
        if (key === 'money') {
            gameState.money += resp.effects[key];
        } else {
            gameState[key] = Math.max(0, Math.min(100, (gameState[key] || 0) + resp.effects[key]));
        }
    });

    responsibilityTimers[type] = { lastFulfilled: Date.now(), urgent: false };

    addEvent(`✅ ${resp.name} completed!`, 'positive');
    updateUI();
    renderResponsibilities();
}

// Responsibility system
function startResponsibilitySystem() {
    setInterval(() => {
        if (!gameState.isAlive) return;

        gameState.responsibilities.forEach(type => {
            const resp = responsibilityTypes[type];
            if (!responsibilityTimers[type]) {
                responsibilityTimers[type] = { lastFulfilled: Date.now(), urgent: false };
            }

            const timeSince = Date.now() - responsibilityTimers[type].lastFulfilled;
            const urgentTime = resp.frequency === 'always' ? 15000 : resp.frequency === 'often' ? 25000 : 40000;

            if (timeSince > urgentTime) {
                if (!responsibilityTimers[type].urgent) {
                    responsibilityTimers[type].urgent = true;
                    addEvent(`⚠️ ${resp.name} is becoming urgent!`, 'negative');
                    renderResponsibilities();
                }

                if (timeSince > urgentTime * 1.5) {
                    Object.keys(resp.neglectPenalty).forEach(key => {
                        if (key === 'money') {
                            gameState.money += resp.neglectPenalty[key];
                        } else {
                            gameState[key] = Math.max(0, (gameState[key] || 0) + resp.neglectPenalty[key]);
                        }
                    });
                    addEvent(`❌ You neglected ${resp.name}! Severe consequences!`, 'negative');
                    responsibilityTimers[type] = { lastFulfilled: Date.now(), urgent: false };
                    updateUI();
                    renderResponsibilities();
                }
            }
        });
    }, 5000);
}

// Render shop items
function renderShop() {
    const container = document.getElementById('shop-container');
    container.innerHTML = '';

    shopItems.forEach(item => {
        const div = document.createElement('div');
        div.className = 'shop-item';

        const owned = gameState.ownedItems.includes(item.id);
        const canAfford = gameState.money >= item.cost;
        const stageMatch = item.stage === 'all' || item.stage === gameState.lifeStage;
        const meetsRequirement = !item.requirement ||
            (item.requirement.parent && gameState.choices.includes('parent'));

        if (owned) {
            div.classList.add('owned');
        } else if (!canAfford || !stageMatch || !meetsRequirement) {
            div.classList.add('disabled');
        }

        div.innerHTML = `
            <div class="item-name">${item.name}</div>
            <div class="item-description">${item.description}</div>
            <div class="item-price">Cost: $${item.cost}</div>
            ${owned ? '<div class="item-status">✓ OWNED</div>' : ''}
            ${!meetsRequirement ? '<div class="item-status" style="color: #666;">Requirements not met</div>' : ''}
        `;

        if (!owned && canAfford && stageMatch && meetsRequirement) {
            div.onclick = () => buyItem(item);
        }

        container.appendChild(div);
    });
}

// Buy a shop item
function buyItem(item) {
    if (gameState.money < item.cost || gameState.ownedItems.includes(item.id)) {
        return;
    }

    resetAction(); // Reset boredom timer for impossible mode

    gameState.money -= item.cost;
    gameState.ownedItems.push(item.id);

    Object.keys(item.effects).forEach(key => {
        gameState[key] = Math.max(0, Math.min(100, (gameState[key] || 0) + item.effects[key]));
    });

    addEvent(`🎁 Purchased ${item.name}!`, 'milestone');
    updateUI();
    renderShop();
}

// Add event to log
function addEvent(message, type = 'normal') {
    const eventsList = document.getElementById('events-list');
    const event = document.createElement('div');
    event.className = `event ${type}`;
    event.textContent = message;

    eventsList.insertBefore(event, eventsList.firstChild);

    if (eventsList.children.length > 15) {
        eventsList.removeChild(eventsList.lastChild);
    }
}

function calculateScore() {
    return Math.round(
        gameState.money +
        (gameState.happiness * 10) +
        (gameState.health * 10) +
        (gameState.social * 5) +
        (gameState.education * 5) +
        (gameState.ownedItems.length * 100) +
        (gameState.choices.length * 150) +
        (gameState.age * 20)
    );
}

// End game
function endGame() {
    const finalScore = calculateScore();

    if (gameState.isChicken) {
        addEvent(`🐔 You lived a full chicken life!`, 'milestone');
    } else {
        addEvent(`🏁 You lived a full life!`, 'milestone');
    }
    addEvent(`Final Score: ${finalScore} points`, 'milestone');

    // Update quest progress
    updateQuestProgress('daily');
    updateQuestProgress('weekly');
    updateQuestProgress('monthly');

    setTimeout(() => {
        showWinScreen(finalScore);
    }, 1000);
}

function showWinScreen(finalScore) {
    const screen = document.getElementById('win-screen');
    const statsDiv = document.getElementById('win-stats');

    // Update title for chicken mode
    const titleEl = screen.querySelector('.game-end-title');
    const subtitleEl = screen.querySelector('.game-end-subtitle');
    if (gameState.isChicken) {
        titleEl.textContent = '🐔 Congratulations!';
        subtitleEl.textContent = 'You lived a full chicken life!';
    } else {
        titleEl.textContent = '🎉 Congratulations!';
        subtitleEl.textContent = 'You lived a full life!';
    }

    const xpEarned = awardGameXP();

    statsDiv.innerHTML = `
        <div class="stat-row">
            <span class="stat-row-label">Age Reached:</span>
            <span class="stat-row-value">${Math.floor(gameState.age)} years</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Final Career:</span>
            <span class="stat-row-value">${gameState.career ? careers[gameState.career].name : 'None'}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Final Money:</span>
            <span class="stat-row-value">$${Math.max(0, gameState.money)}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Final Happiness:</span>
            <span class="stat-row-value">${Math.max(0, Math.min(100, gameState.happiness))}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Final Health:</span>
            <span class="stat-row-value">${Math.max(0, Math.min(100, gameState.health))}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Life Choices Made:</span>
            <span class="stat-row-value">${gameState.choices.length}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Difficulty:</span>
            <span class="stat-row-value">${difficultySettings[gameState.difficulty].name}</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">XP Earned:</span>
            <span class="stat-row-value">+${xpEarned} XP</span>
        </div>
        <div class="stat-row">
            <span class="stat-row-label">Final Score:</span>
            <span class="stat-row-value">${finalScore}</span>
        </div>
    `;

    screen.classList.add('active');

    document.getElementById('win-restart').onclick = () => {
        screen.classList.remove('active');
        showMainMenu();
    };
}

// Reset game
function resetGame() {
    const savedDifficulty = gameState.difficulty; // Preserve difficulty setting

    // Stop impossible mode if active
    if (savedDifficulty === 'impossible') {
        stopImpossibleMode();
    }

    gameState.age = 0;
    gameState.progress = 0;
    gameState.money = 0;
    gameState.happiness = 100;
    gameState.health = 100;
    gameState.education = 0;
    gameState.social = 0;
    gameState.lifeStage = gameState.isChicken ? 'chick' : 'baby';
    gameState.career = null;
    gameState.careerLevel = 0;
    gameState.responsibilities = [];
    gameState.choices = [];
    gameState.ownedItems = [];
    gameState.isAlive = true;
    gameState.randomEventTimer = 0;
    gameState.difficulty = savedDifficulty; // Restore difficulty
    gameState.powerupEffects = {}; // Reset powerup effects
    responsibilityTimers = {};

    document.getElementById('events-list').innerHTML = '';
    document.getElementById('career-stat').style.display = 'none';

    // Initialize game fresh
    updateUI();
    renderActivities();
    renderShop();
    renderResponsibilities();
    renderPowerups();
    if (gameState.isChicken) {
        addEvent('🐔 Welcome to the Chicken Life! Peck, cluck, and survive your way through the coop!', 'milestone');
    } else {
        addEvent('🎉 Welcome to Get a Life! Your choices shape your destiny...', 'milestone');
    }
    startResponsibilitySystem();
    startRandomEventSystem();

    // Start impossible mode if selected
    if (gameState.difficulty === 'impossible') {
        startImpossibleMode();
    }
}

// XP and Leveling System
function gainXP(amount) {
    playerProgression.xp += amount;
    const xpNeeded = getXPNeeded(playerProgression.level);

    if (playerProgression.xp >= xpNeeded) {
        levelUp();
    }

    updateLevelDisplays();
    saveProgression();
}

function getXPNeeded(level) {
    return Math.floor(100 * Math.pow(1.5, level - 1));
}

function levelUp() {
    playerProgression.level++;
    playerProgression.xp = 0;

    // Unlock careers at this level
    Object.keys(careers).forEach(careerKey => {
        const career = careers[careerKey];
        if (career.unlockLevel === playerProgression.level && !playerProgression.unlockedCareers.includes(careerKey)) {
            playerProgression.unlockedCareers.push(careerKey);
            addEvent(`🎉 Career Unlocked: ${career.name}!`, 'milestone');
        }
    });

    addEvent(`⬆️ LEVEL UP! You are now level ${playerProgression.level}!`, 'milestone');
    saveProgression();
    updateLevelDisplays();
    renderCareerDevelopment();
}

function updateLevelDisplays() {
    const level = playerProgression.level;
    const xp = playerProgression.xp;
    const xpNeeded = getXPNeeded(level);
    const percentage = (xp / xpNeeded) * 100;

    // Update menu displays
    ['menu', 'career'].forEach(prefix => {
        const levelEl = document.getElementById(`${prefix}-level`);
        const xpEl = document.getElementById(`${prefix}-xp`);
        const xpNeededEl = document.getElementById(`${prefix}-xp-needed`);
        const barEl = document.getElementById(`${prefix}-xp-bar`);

        if (levelEl) levelEl.textContent = level;
        if (xpEl) xpEl.textContent = xp;
        if (xpNeededEl) xpNeededEl.textContent = xpNeeded;
        if (barEl) barEl.style.width = `${percentage}%`;
    });
}

// Menu Navigation
function showMainMenu() {
    // Stop impossible mode if active
    if (gameState.difficulty === 'impossible' && gameState.isAlive) {
        stopImpossibleMode();
    }

    document.getElementById('main-menu').classList.add('active');
    document.getElementById('career-dev-screen').classList.remove('active');
    document.querySelector('.game-container').style.display = 'none';
    document.getElementById('settings-btn').style.display = 'none';

    const mainMenuBtn = document.getElementById('main-menu-btn');
    if (mainMenuBtn) mainMenuBtn.style.display = 'none';

    updateLevelDisplays();
    updateUndevelopButton();
}

function hideMainMenu() {
    document.getElementById('main-menu').classList.remove('active');
    document.querySelector('.game-container').style.display = 'block';
    document.getElementById('settings-btn').style.display = 'flex';

    const mainMenuBtn = document.getElementById('main-menu-btn');
    if (mainMenuBtn) mainMenuBtn.style.display = 'flex';

    const undevelopBtn = document.getElementById('undevelop-btn');
    if (undevelopBtn) undevelopBtn.style.display = 'none';
}

function showCareerDevelopment() {
    document.getElementById('main-menu').classList.remove('active');
    document.getElementById('career-dev-screen').classList.add('active');
    updateLevelDisplays();
    renderCareerDevelopment();
}

function hideCareerDevelopment() {
    document.getElementById('career-dev-screen').classList.remove('active');
    showMainMenu();
}

// Render Career Development Screen
function renderCareerDevelopment() {
    const grid = document.getElementById('careers-grid');
    grid.innerHTML = '';

    Object.keys(careers).forEach(careerKey => {
        const career = careers[careerKey];
        const isUnlocked = playerProgression.unlockedCareers.includes(careerKey);
        const canUnlock = playerProgression.level >= career.unlockLevel;

        const card = document.createElement('div');
        card.className = `career-card ${isUnlocked ? 'unlocked' : 'locked'}`;

        card.innerHTML = `
            <div class="career-card-header">
                <div class="career-icon">${career.icon}</div>
                ${!isUnlocked ? '<div class="career-lock">🔒</div>' : ''}
            </div>
            <div class="career-name">${career.name}</div>
            <div class="career-description">${career.description}</div>
            <div class="career-stats">
                <div class="career-stat">
                    <span class="career-stat-label">Salary:</span>
                    <span class="career-stat-value">$${career.salary}</span>
                </div>
                <div class="career-stat">
                    <span class="career-stat-label">Education Required:</span>
                    <span class="career-stat-value">${career.educationRequired}</span>
                </div>
                <div class="career-stat">
                    <span class="career-stat-label">Category:</span>
                    <span class="career-stat-value">${career.category.toUpperCase()}</span>
                </div>
            </div>
            ${isUnlocked
                ? '<div class="career-unlocked-badge">✅ UNLOCKED</div>'
                : `<div class="career-unlock-req">Unlock at Level ${career.unlockLevel}</div>`
            }
        `;

        grid.appendChild(card);
    });
}

// Menu Button Handlers
function initMenuHandlers() {
    const playBtn = document.getElementById('play-btn');
    const careerDevBtn = document.getElementById('career-dev-btn');
    const careerBackBtn = document.getElementById('career-back-btn');
    const careerPrefBtn = document.getElementById('career-pref-btn');
    const careerPrefBackBtn = document.getElementById('career-pref-back-btn');
    const questsBtn = document.getElementById('quests-btn');
    const questsBackBtn = document.getElementById('quests-back-btn');
    const achievementsBtn = document.getElementById('achievements-btn');
    const achievementsBackBtn = document.getElementById('achievements-back-btn');
    const redeemBtn = document.getElementById('redeem-btn');
    const redeemBackBtn = document.getElementById('redeem-back-btn');

    playBtn.addEventListener('click', () => {
        // Show chicken modal first if unlocked
        if (playerProgression.chickenMode) {
            showChickenSelection();
        } else {
            showDifficultySelection();
        }
    });

    careerDevBtn.addEventListener('click', () => {
        showCareerDevelopment();
    });

    careerBackBtn.addEventListener('click', () => {
        hideCareerDevelopment();
    });

    careerPrefBtn.addEventListener('click', () => {
        showCareerPreferences();
    });

    careerPrefBackBtn.addEventListener('click', () => {
        hideCareerPreferences();
    });

    questsBtn.addEventListener('click', () => {
        showQuests();
    });

    questsBackBtn.addEventListener('click', () => {
        hideQuests();
    });

    achievementsBtn.addEventListener('click', () => {
        showAchievements();
    });

    achievementsBackBtn.addEventListener('click', () => {
        hideAchievements();
    });

    redeemBtn.addEventListener('click', () => {
        showRedeem();
    });

    redeemBackBtn.addEventListener('click', () => {
        hideRedeem();
    });

    // Difficulty selection buttons
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    difficultyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const difficulty = btn.dataset.difficulty;
            const chickenChoice = btn.dataset.chicken;

            if (difficulty) {
                startGameWithDifficulty(difficulty);
            } else if (chickenChoice) {
                handleChickenChoice(chickenChoice);
            }
        });
    });
}

function showChickenSelection() {
    document.getElementById('chicken-modal').classList.add('active');
}

function hideChickenSelection() {
    document.getElementById('chicken-modal').classList.remove('active');
}

function handleChickenChoice(choice) {
    gameState.isChicken = (choice === 'yes');
    hideChickenSelection();
    showDifficultySelection();
}

function showDifficultySelection() {
    document.getElementById('difficulty-modal').classList.add('active');
}

function hideDifficultySelection() {
    document.getElementById('difficulty-modal').classList.remove('active');
}

function startGameWithDifficulty(difficulty) {
    gameState.difficulty = difficulty;
    localStorage.setItem('gameDifficulty', difficulty);
    hideDifficultySelection();
    hideMainMenu();
    resetGame();
}

// Update endGame and die functions to give XP
function awardGameXP() {
    const baseXP = 10;
    const ageBonus = Math.floor(gameState.age * 2);
    const scoreBonus = Math.floor(calculateScore() / 100);
    const difficultyMultiplier = gameState.difficulty === 'impossible' ? 3 : gameState.difficulty === 'extreme' ? 2 : gameState.difficulty === 'hard' ? 1.5 : 1;

    const totalXP = Math.floor((baseXP + ageBonus + scoreBonus) * difficultyMultiplier);

    playerProgression.totalGamesPlayed++;
    if (gameState.age > playerProgression.highestAge) {
        playerProgression.highestAge = gameState.age;
    }
    playerProgression.totalScore += calculateScore();

    gainXP(totalXP);

    return totalXP;
}

// Career Preferences Screen
function showCareerPreferences() {
    document.getElementById('main-menu').classList.remove('active');
    document.getElementById('career-pref-screen').classList.add('active');
    renderCareerPreferences();
}

function hideCareerPreferences() {
    document.getElementById('career-pref-screen').classList.remove('active');
    showMainMenu();
}

function renderCareerPreferences() {
    const grid = document.getElementById('career-pref-grid');
    grid.innerHTML = '';

    playerProgression.unlockedCareers.forEach(careerKey => {
        const career = careers[careerKey];
        const isPreferred = playerProgression.preferredCareer === careerKey;

        const card = document.createElement('div');
        card.className = `career-card unlocked ${isPreferred ? 'preferred' : ''}`;

        card.innerHTML = `
            <div class="career-card-header">
                <div class="career-icon">${career.icon}</div>
                ${isPreferred ? '<div class="career-preferred-badge">⭐</div>' : ''}
            </div>
            <div class="career-name">${career.name}</div>
            <div class="career-description">${career.description}</div>
            <button class="career-select-btn ${isPreferred ? 'selected' : ''}">${isPreferred ? '✓ Selected' : 'Select'}</button>
        `;

        const selectBtn = card.querySelector('.career-select-btn');
        selectBtn.onclick = () => {
            playerProgression.preferredCareer = isPreferred ? null : careerKey;
            saveProgression();
            renderCareerPreferences();
        };

        grid.appendChild(card);
    });
}

// Quests Screen
function showQuests() {
    document.getElementById('main-menu').classList.remove('active');
    document.getElementById('quests-screen').classList.add('active');
    checkQuestResets();
    renderQuests();
}

function hideQuests() {
    document.getElementById('quests-screen').classList.remove('active');
    showMainMenu();
}

function checkQuestResets() {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;
    const oneMonth = 30 * oneDay;

    // Reset daily quests
    if (now - playerProgression.lastDailyReset > oneDay) {
        playerProgression.dailyQuests = generateQuests('daily');
        playerProgression.lastDailyReset = now;
        saveProgression();
    }

    // Reset weekly quests
    if (now - playerProgression.lastWeeklyReset > oneWeek) {
        playerProgression.weeklyQuests = generateQuests('weekly');
        playerProgression.lastWeeklyReset = now;
        saveProgression();
    }

    // Reset monthly quests
    if (now - playerProgression.lastMonthlyReset > oneMonth) {
        playerProgression.monthlyQuests = generateQuests('monthly');
        playerProgression.lastMonthlyReset = now;
        saveProgression();
    }

    // Initialize if empty
    if (playerProgression.dailyQuests.length === 0) playerProgression.dailyQuests = generateQuests('daily');
    if (playerProgression.weeklyQuests.length === 0) playerProgression.weeklyQuests = generateQuests('weekly');
    if (playerProgression.monthlyQuests.length === 0) playerProgression.monthlyQuests = generateQuests('monthly');
}

function generateQuests(type) {
    const templates = questTemplates[type];
    return templates.slice(0, 3).map(template => ({
        ...template,
        progress: 0,
        completed: false,
        claimed: false
    }));
}

function renderQuests() {
    document.getElementById('quest-points').textContent = playerProgression.questPoints;

    renderQuestList('daily', playerProgression.dailyQuests);
    renderQuestList('weekly', playerProgression.weeklyQuests);
    renderQuestList('monthly', playerProgression.monthlyQuests);
}

function renderQuestList(type, quests) {
    const container = document.getElementById(`${type}-quests`);
    container.innerHTML = '';

    if (quests.length === 0) {
        container.innerHTML = '<p>No quests available</p>';
        return;
    }

    quests.forEach((quest, index) => {
        const card = document.createElement('div');
        card.className = `quest-card ${quest.completed ? 'completed' : ''} ${quest.claimed ? 'claimed' : ''}`;

        const progressPercent = Math.min(100, (quest.progress / quest.target) * 100);

        card.innerHTML = `
            <div class="quest-title">${quest.title}</div>
            <div class="quest-description">${quest.description}</div>
            <div class="quest-progress">
                <div class="quest-progress-bar">
                    <div class="quest-progress-fill" style="width: ${progressPercent}%"></div>
                </div>
                <div class="quest-progress-text">${quest.progress}/${quest.target}</div>
            </div>
            <div class="quest-reward">Reward: ${quest.reward} Quest Points</div>
            ${quest.completed && !quest.claimed ? '<button class="quest-claim-btn">Claim Reward</button>' : ''}
            ${quest.claimed ? '<div style="text-align: center; color: #28a745; font-weight: bold;">✓ Claimed</div>' : ''}
        `;

        if (quest.completed && !quest.claimed) {
            const claimBtn = card.querySelector('.quest-claim-btn');
            claimBtn.onclick = () => claimQuest(type, index);
        }

        container.appendChild(card);
    });
}

function updateQuestProgress(type, value) {
    const questList = type === 'daily' ? playerProgression.dailyQuests :
                      type === 'weekly' ? playerProgression.weeklyQuests :
                      playerProgression.monthlyQuests;

    questList.forEach(quest => {
        if (quest.completed || quest.claimed) return;

        switch(quest.type) {
            case 'gamesPlayed':
                quest.progress++;
                break;
            case 'age':
                quest.progress = Math.max(quest.progress, gameState.age);
                break;
            case 'money':
                quest.progress = Math.max(quest.progress, gameState.money);
                break;
            case 'happiness':
                quest.progress = Math.max(quest.progress, gameState.happiness);
                break;
            case 'score':
                quest.progress = Math.max(quest.progress, calculateScore());
                break;
            case 'career':
                if (gameState.career) quest.progress = 1;
                break;
            case 'hardMode':
                if (gameState.difficulty === 'hard' && gameState.lifeStage === 'end') quest.progress = 1;
                break;
            case 'impossibleMode':
                if (gameState.difficulty === 'impossible' && gameState.lifeStage === 'end') quest.progress = 1;
                break;
        }

        if (quest.progress >= quest.target) {
            quest.completed = true;
        }
    });

    saveProgression();
}

function claimQuest(type, index) {
    const questList = type === 'daily' ? playerProgression.dailyQuests :
                      type === 'weekly' ? playerProgression.weeklyQuests :
                      playerProgression.monthlyQuests;

    const quest = questList[index];
    if (quest.completed && !quest.claimed) {
        quest.claimed = true;
        playerProgression.questPoints += quest.reward;
        saveProgression();
        renderQuests();
    }
}

// Redeem Code Screen
function showRedeem() {
    document.getElementById('main-menu').classList.remove('active');
    document.getElementById('redeem-screen').classList.add('active');
    renderRedeemedCodes();
    initRedeemHandlers();
}

function hideRedeem() {
    document.getElementById('redeem-screen').classList.remove('active');
    showMainMenu();
}

function initRedeemHandlers() {
    const redeemBtn = document.getElementById('redeem-submit');
    const redeemInput = document.getElementById('redeem-input');

    redeemBtn.onclick = () => {
        const code = redeemInput.value.trim().toUpperCase();
        if (!code) {
            showRedeemMessage('Please enter a code!', 'error');
            return;
        }

        if (playerProgression.redeemedCodes.includes(code)) {
            showRedeemMessage('Code already redeemed!', 'error');
            return;
        }

        if (validRedeemCodes[code]) {
            const codeData = validRedeemCodes[code];
            playerProgression.redeemedCodes.push(code);
            codeData.reward();
            showRedeemMessage(`Success! ${codeData.description}`, 'success');
            renderRedeemedCodes();
            redeemInput.value = '';
        } else {
            showRedeemMessage('Invalid code!', 'error');
        }
    };

    redeemInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            redeemBtn.click();
        }
    });
}

function showRedeemMessage(message, type) {
    const messageEl = document.getElementById('redeem-message');
    messageEl.textContent = message;
    messageEl.className = `redeem-message ${type}`;
    setTimeout(() => {
        messageEl.className = 'redeem-message';
        messageEl.textContent = '';
    }, 3000);
}

function renderRedeemedCodes() {
    const container = document.getElementById('redeemed-codes');
    if (playerProgression.redeemedCodes.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = '<h3>Redeemed Codes:</h3>';
    playerProgression.redeemedCodes.forEach(code => {
        const codeData = validRedeemCodes[code];
        const item = document.createElement('div');
        item.className = 'redeemed-code-item';
        item.innerHTML = `<strong>${code}</strong><br>${codeData ? codeData.name : 'Unknown Code'}`;
        container.appendChild(item);
    });
}

// Update career determination to use preferences
function determineCareerUpdated() {
    const edu = gameState.education;
    let careerChoice;
    const unlocked = playerProgression.unlockedCareers;
    const preferred = playerProgression.preferredCareer;

    // 70% chance to get preferred career if unlocked and meets requirements
    if (preferred && unlocked.includes(preferred) && Math.random() < 0.7) {
        const preferredCareer = careers[preferred];
        if (edu >= preferredCareer.educationRequired) {
            careerChoice = preferred;
            addEvent(`💼 You got your preferred career: ${preferredCareer.name}!`, 'milestone');
            gameState.career = careerChoice;
            gameState.careerLevel = 1;
            return;
        }
    }

    // Fallback to normal logic but only from unlocked careers
    if (gameState.choices.includes('entrepreneur') && unlocked.includes('business')) {
        careerChoice = 'business';
    } else if (gameState.choices.includes('athletic') && gameState.health > 70 && unlocked.includes('athlete')) {
        careerChoice = 'athlete';
    } else if (gameState.choices.includes('creative') && unlocked.includes('artist')) {
        careerChoice = 'artist';
    } else if (gameState.choices.includes('tech') && edu >= 60 && unlocked.includes('engineer')) {
        careerChoice = 'engineer';
    } else if (edu >= 85 && unlocked.includes('lawyer')) {
        careerChoice = 'lawyer';
    } else if (edu >= 80 && unlocked.includes('doctor')) {
        careerChoice = 'doctor';
    } else if (edu >= 70 && unlocked.includes('engineer')) {
        careerChoice = 'engineer';
    } else if (edu >= 60 && unlocked.includes('nurse')) {
        careerChoice = 'nurse';
    } else if (edu >= 50 && unlocked.includes('teacher')) {
        careerChoice = 'teacher';
    } else if (edu >= 20) {
        careerChoice = 'retail';
    } else {
        careerChoice = 'unemployed';
    }

    if (gameState.choices.includes('addict')) {
        careerChoice = 'unemployed';
        addEvent('💔 Drug addiction ruined your career prospects', 'negative');
    }

    gameState.career = careerChoice;
    gameState.careerLevel = 1;
    addEvent(`💼 You became a ${careers[careerChoice].name}!`, 'milestone');
}

// Achievements Screen
function showAchievements() {
    document.getElementById('main-menu').classList.remove('active');
    document.getElementById('achievements-screen').classList.add('active');
    renderAchievements();
}

function hideAchievements() {
    document.getElementById('achievements-screen').classList.remove('active');
    showMainMenu();
}

function renderAchievements() {
    const grid = document.getElementById('achievements-grid');
    const unlockedCount = playerProgression.achievements.length;
    const totalCount = Object.keys(achievements).length;
    document.getElementById('achievements-count').textContent = `${unlockedCount} / ${totalCount}`;

    grid.innerHTML = '';

    Object.keys(achievements).forEach(careerKey => {
        const achievement = achievements[careerKey];
        const isUnlocked = playerProgression.achievements.includes(careerKey);

        const card = document.createElement('div');
        card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`;

        card.innerHTML = `
            <div class="achievement-header">
                <div class="achievement-icon">${achievement.icon}</div>
                ${!isUnlocked ? '<div class="achievement-lock">🔒</div>' : ''}
            </div>
            <div class="achievement-title">${achievement.name}</div>
            <div class="achievement-description">${achievement.description}</div>
            <div class="achievement-reward">
                <div class="achievement-reward-title">🎁 Reward: ${achievement.powerupName}</div>
                <div class="achievement-reward-desc">${achievement.powerupDesc}</div>
            </div>
            ${isUnlocked ?
                '<div class="achievement-unlocked-badge">✓ Unlocked!</div>' :
                '<div class="achievement-locked-badge">🔒 Locked</div>'
            }
        `;

        grid.appendChild(card);
    });
}

function unlockAchievement(careerKey) {
    if (!playerProgression.achievements.includes(careerKey) && achievements[careerKey]) {
        playerProgression.achievements.push(careerKey);
        const achievement = achievements[careerKey];
        const powerupId = achievement.powerup;

        // Grant powerup
        if (!playerProgression.powerups[powerupId]) {
            playerProgression.powerups[powerupId] = 0;
        }
        playerProgression.powerups[powerupId]++;

        saveProgression();
        addEvent(`🏆 Achievement Unlocked: ${achievement.name}! You received ${achievement.powerupName}!`, 'milestone');
    }
}

// Powerups System
function renderPowerups() {
    const section = document.getElementById('powerups-section');
    const container = document.getElementById('powerups-container');

    const hasPowerups = Object.keys(playerProgression.powerups).some(key => playerProgression.powerups[key] > 0);

    if (!hasPowerups) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    container.innerHTML = '';

    Object.keys(playerProgression.powerups).forEach(powerupId => {
        const count = playerProgression.powerups[powerupId];
        if (count <= 0) return;

        const achievement = Object.values(achievements).find(a => a.powerup === powerupId);
        if (!achievement) return;

        const item = document.createElement('div');
        item.className = 'powerup-item';
        item.innerHTML = `
            <div class="powerup-info">
                <div class="powerup-name">${achievement.powerupName}</div>
                <div class="powerup-effect">${achievement.powerupDesc}</div>
            </div>
            <div class="powerup-count">×${count}</div>
        `;

        item.onclick = () => usePowerup(powerupId);
        container.appendChild(item);
    });
}

function usePowerup(powerupId) {
    if (!playerProgression.powerups[powerupId] || playerProgression.powerups[powerupId] <= 0) {
        return;
    }

    const achievement = Object.values(achievements).find(a => a.powerup === powerupId);

    // Apply powerup effect
    switch(powerupId) {
        case 'small_boost':
            gameState.health = Math.min(100, gameState.health + 10);
            gameState.happiness = Math.min(100, gameState.happiness + 10);
            gameState.education = Math.min(100, gameState.education + 10);
            gameState.social = Math.min(100, gameState.social + 10);
            addEvent(`⚡ Used ${achievement.powerupName}! All stats +10!`, 'positive');
            break;
        case 'restart':
            gameState.health = Math.min(100, gameState.health + 50);
            gameState.happiness = Math.min(100, gameState.happiness + 50);
            addEvent(`⚡ Used ${achievement.powerupName}! Health and Happiness restored!`, 'positive');
            break;
        case 'knowledge':
            gameState.education = Math.min(100, gameState.education + 30);
            addEvent(`⚡ Used ${achievement.powerupName}! Education +30!`, 'positive');
            break;
        case 'happiness_boost':
            gameState.happiness = Math.min(100, gameState.happiness + 50);
            addEvent(`⚡ Used ${achievement.powerupName}! Happiness +50!`, 'positive');
            break;
        case 'health_boost':
            gameState.health = Math.min(100, gameState.health + 50);
            addEvent(`⚡ Used ${achievement.powerupName}! Health +50!`, 'positive');
            break;
        case 'double_income':
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.doubleIncome = gameState.age + 10;
            addEvent(`⚡ Used ${achievement.powerupName}! Double income for 10 years!`, 'positive');
            break;
        case 'vitality':
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.vitality = true;
            addEvent(`⚡ Used ${achievement.powerupName}! Health decays slower!`, 'positive');
            break;
        case 'immunity':
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.immunity = 3;
            addEvent(`⚡ Used ${achievement.powerupName}! Protected from 3 negative health events!`, 'positive');
            break;
        case 'protection':
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.protection = 1;
            addEvent(`⚡ Used ${achievement.powerupName}! Protected from next negative event!`, 'positive');
            break;
        case 'wealth':
            gameState.money += 5000;
            addEvent(`⚡ Used ${achievement.powerupName}! +$5000!`, 'positive');
            break;
        case 'age_slow':
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.ageSlow = gameState.age + 20;
            addEvent(`⚡ Used ${achievement.powerupName}! Age 50% slower for 20 years!`, 'positive');
            break;
        case 'social_master':
            gameState.social = 100;
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.socialMaster = true;
            addEvent(`⚡ Used ${achievement.powerupName}! Social maxed and maintained!`, 'positive');
            break;
        case 'influence':
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.influence = true;
            addEvent(`⚡ Used ${achievement.powerupName}! Better event outcomes!`, 'positive');
            break;
        case 'cosmic_luck':
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.cosmicLuck = gameState.age + 15;
            addEvent(`⚡ Used ${achievement.powerupName}! Extremely lucky for 15 years!`, 'positive');
            break;
        case 'mega_wealth':
            gameState.money += 20000;
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.tripleIncome = true;
            addEvent(`⚡ Used ${achievement.powerupName}! +$20000 and triple income!`, 'positive');
            break;
        case 'time_machine':
            gameState.age = Math.max(18, gameState.age - 10);
            addEvent(`⚡ Used ${achievement.powerupName}! Age reversed by 10 years!`, 'positive');
            break;
        case 'god_mode':
            gameState.health = 100;
            gameState.happiness = 100;
            gameState.education = 100;
            gameState.social = 100;
            gameState.powerupEffects = gameState.powerupEffects || {};
            gameState.powerupEffects.godMode = gameState.age + 20;
            addEvent(`⚡ Used ${achievement.powerupName}! GOD MODE ACTIVATED FOR 20 YEARS!`, 'positive');
            break;
    }

    // Consume powerup
    playerProgression.powerups[powerupId]--;
    saveProgression();

    // Update displays
    updateStats();
    renderPowerups();
}

// Easter Egg - Secret Chicken Mode
function initEasterEgg() {
    const secretEgg = document.getElementById('secret-egg');
    if (!secretEgg) return;

    secretEgg.addEventListener('click', () => {
        playerProgression.chickenClicks++;

        if (playerProgression.chickenClicks >= 10 && !playerProgression.chickenMode) {
            playerProgression.chickenMode = true;
            playerProgression.unlockedCareers.push('chicken_free', 'chicken_caged', 'chicken_wild');
            saveProgression();

            // Visual feedback
            secretEgg.style.opacity = '1';
            secretEgg.style.fontSize = '2em';
            addEvent('🐔🎉 SECRET UNLOCKED: CHICKEN MODE ACTIVATED! 🐔🎉', 'milestone');

            setTimeout(() => {
                alert('🐔 CONGRATULATIONS! 🐔\n\nYou\'ve discovered the SECRET CHICKEN MODE!\n\nYou can now live life as a chicken!\nChoose from Free-Range, Caged, or Wild Chicken careers!\n\nEnjoy the cluck life! 🐔🥚');
            }, 500);
        } else if (playerProgression.chickenMode) {
            // Already unlocked - show fun message
            secretEgg.style.opacity = '1';
            const messages = [
                '🐔 Bawk bawk!',
                '🐔 Chicken mode already unlocked!',
                '🥚 Lay any eggs today?',
                '🐓 Cock-a-doodle-doo!'
            ];
            addEvent(messages[Math.floor(Math.random() * messages.length)], 'positive');
        } else {
            // Give a subtle hint
            secretEgg.style.opacity = Math.min(1, 0.01 + (playerProgression.chickenClicks * 0.1));
            if (playerProgression.chickenClicks === 5) {
                addEvent('🐔 ...something is happening...', 'positive');
            }
        }

        saveProgression();
    });
}

// Start the game when page loads
window.onload = function() {
    loadProgression();
    updateLevelDisplays();
    initSettings();
    initMenuHandlers();
    initEasterEgg();
    checkQuestResets();
    updateUndevelopButton();
    showMainMenu();
};
