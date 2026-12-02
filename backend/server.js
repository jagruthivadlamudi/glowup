require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const db = require("./db");
const rateLimit = require("express-rate-limit");
const MySQLStore = require("express-mysql-session")(session);

const app = express();
const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
    app.set("trust proxy", 1);
}

const sessionStore = new MySQLStore({}, db);

app.use(express.json());

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174",
        process.env.FRONTEND_URL
    ].filter(Boolean),
    credentials: true
}));

app.use(session({
    name: "glowup.sid",
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Database Connection
app.get("/api/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            message: "GlowUp database connected successfully!"
        });
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Authentication Middleware
function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Please log in first"
        });
    }

    next();
}

// Safe User Information
function getSafeUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        age: user.age,
        height: user.height,
        weight: user.weight,
        goal: user.goal,
        activity_level: user.activity_level
    };
}

// User Registration
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                message: "Invalid password length"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const hashedPassword = await bcrypt.hash(password, 10);

        await db.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            [name.trim(), normalizedEmail, hashedPassword]
        );

        res.status(201).json({
            message: "Registration successful"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        console.error(error.message);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        message: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});
// User Login
app.post("/api/login", loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message: "Valid email and password are required"
            });
        }

        const [users] = await db.execute(
            "SELECT * FROM users WHERE email = ?",
            [email.trim().toLowerCase()]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        const validPassword = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Session creation failed"
                });
            }

            req.session.user = getSafeUser(user);

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        message: "Session saving failed"
                    });
                }

                res.json({
                    message: "Login successful",
                    user: req.session.user
                });
            });
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Login failed"
        });
    }
});

// Get Logged-in User
app.get("/api/me", requireAuth, async (req, res) => {
    try {
        const [users] = await db.execute(
            `SELECT id, name, email, age, height,
                    weight, goal, activity_level
             FROM users
             WHERE id = ?`,
            [req.session.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            user: getSafeUser(users[0])
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve user"
        });
    }
});

// GET - User Profile
app.get("/api/profile", requireAuth, async (req, res) => {
    try {
        const [users] = await db.execute(
            `SELECT id, name, email, age, height,
                    weight, goal, activity_level
             FROM users
             WHERE id = ?`,
            [req.session.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.json({
            user: getSafeUser(users[0])
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve profile"
        });
    }
});

// UPDATE - User Profile
app.put("/api/profile", requireAuth, async (req, res) => {
    try {
        const {
            name,
            age,
            height,
            weight,
            goal,
            activity_level,
            activityLevel
        } = req.body;

        const activity = activity_level ?? activityLevel;

        const [existingUsers] = await db.execute(
            `SELECT id, name, email, age, height,
                    weight, goal, activity_level
             FROM users WHERE id = ?`,
            [req.session.user.id]
        );

        if (existingUsers.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const current = existingUsers[0];

        const updatedName = name === undefined
            ? current.name : name;

        const updatedAge = age === undefined
            ? current.age : age;

        const updatedHeight = height === undefined
            ? current.height : height;

        const updatedWeight = weight === undefined
            ? current.weight : weight;

        const updatedGoal = goal === undefined
            ? current.goal : goal;

        const updatedActivity = activity === undefined
            ? current.activity_level : activity;

        if (
            typeof updatedName !== "string" ||
            !updatedName.trim() ||
            updatedName.trim().length > 100
        ) {
            return res.status(400).json({
                message: "A valid name is required"
            });
        }

        const ageValue =
            updatedAge == null || updatedAge === ""
                ? null : Number(updatedAge);

        const weightValue =
            updatedWeight == null || updatedWeight === ""
                ? null : Number(updatedWeight);

        if (
            ageValue !== null &&
            (!Number.isInteger(ageValue) ||
             ageValue <= 0 || ageValue > 120)
        ) {
            return res.status(400).json({
                message: "Please enter a valid age"
            });
        }

        if (
            weightValue !== null &&
            (!Number.isFinite(weightValue) ||
             weightValue <= 0 || weightValue > 9999.99)
        ) {
            return res.status(400).json({
                message: "Please enter a valid weight"
            });
        }

        if (
            (updatedHeight != null &&
                (typeof updatedHeight !== "string" ||
                 updatedHeight.length > 30)) ||
            (updatedGoal != null &&
                (typeof updatedGoal !== "string" ||
                 updatedGoal.length > 50)) ||
            (updatedActivity != null &&
                (typeof updatedActivity !== "string" ||
                 updatedActivity.length > 50))
        ) {
            return res.status(400).json({
                message: "Invalid profile details"
            });
        }

        await db.execute(
            `UPDATE users
             SET name = ?,
                 age = ?,
                 height = ?,
                 weight = ?,
                 goal = ?,
                 activity_level = ?
             WHERE id = ?`,
            [
                updatedName.trim(),
                ageValue,
                updatedHeight || null,
                weightValue,
                updatedGoal || null,
                updatedActivity || null,
                req.session.user.id
            ]
        );

        const [users] = await db.execute(
            `SELECT id, name, email, age, height,
                    weight, goal, activity_level
             FROM users
             WHERE id = ?`,
            [req.session.user.id]
        );

        req.session.user = getSafeUser(users[0]);

        req.session.save((error) => {
            if (error) {
                return res.status(500).json({
                    message: "Profile saved but session update failed"
                });
            }

            res.json({
                message: "Profile updated successfully",
                user: req.session.user
            });
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to update profile"
        });
    }
});

// User Logout
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("glowup.sid");

        res.json({
            message: "Logout successful"
        });
    });
});

// CREATE - Add a workout
app.post("/api/workouts", requireAuth, async (req, res) => {
    try {
        const { name, duration, category, notes } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 150 ||
            !Number.isInteger(duration) ||
            duration <= 0 ||
            duration > 2147483647 ||
            (category != null &&
                (typeof category !== "string" ||
                 category.length > 100)) ||
            (notes != null &&
                (typeof notes !== "string" ||
                 Buffer.byteLength(notes) > 65535))
        ) {
            return res.status(400).json({
                message: "Invalid workout details"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO workouts
             (user_id, name, duration, category, notes)
             VALUES (?, ?, ?, ?, ?)`,
            [
                req.session.user.id,
                name.trim(),
                duration,
                category || null,
                notes || null
            ]
        );

        res.status(201).json({
            message: "Workout added successfully",
            id: result.insertId
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to add workout"
        });
    }
});

// READ - Get saved workouts
app.get("/api/workouts", requireAuth, async (req, res) => {
    try {
        const [workouts] = await db.execute(
            "SELECT * FROM workouts WHERE user_id = ? ORDER BY id DESC",
            [req.session.user.id]
        );

        res.json(workouts);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve workouts"
        });
    }
});

// UPDATE - Edit a workout
app.put("/api/workouts/:id", requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, duration, category, notes } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 150 ||
            !Number.isInteger(duration) ||
            duration <= 0 ||
            duration > 2147483647 ||
            (category != null &&
                (typeof category !== "string" ||
                 category.length > 100)) ||
            (notes != null &&
                (typeof notes !== "string" ||
                 Buffer.byteLength(notes) > 65535))
        ) {
            return res.status(400).json({
                message: "Invalid workout details"
            });
        }

        const [result] = await db.execute(
            `UPDATE workouts
             SET name = ?, duration = ?, category = ?, notes = ?
             WHERE id = ? AND user_id = ?`,
            [
                name.trim(),
                duration,
                category || null,
                notes || null,
                id,
                req.session.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Workout not found"
            });
        }

        res.json({
            message: "Workout updated successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to update workout"
        });
    }
});

// DELETE - Remove a workout
app.delete("/api/workouts/:id", requireAuth, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.execute(
            "DELETE FROM workouts WHERE id = ? AND user_id = ?",
            [id, req.session.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Workout not found"
            });
        }

        res.json({
            message: "Workout deleted successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to delete workout"
        });
    }
});
// GET - Retrieve today's water intake
app.get("/api/hydration", requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT glasses FROM hydration
             WHERE user_id = ? AND log_date = CURDATE()`,
            [req.session.user.id]
        );

        res.json({
            glasses: rows.length > 0 ? rows[0].glasses : 0
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve water intake"
        });
    }
});

// POST - Add one glass of water
app.post("/api/hydration", requireAuth, async (req, res) => {
    try {
        await db.execute(
            `INSERT INTO hydration (user_id, glasses, log_date)
             VALUES (?, 1, CURDATE())
             ON DUPLICATE KEY UPDATE glasses = glasses + 1`,
            [req.session.user.id]
        );

        const [rows] = await db.execute(
            `SELECT glasses FROM hydration
             WHERE user_id = ? AND log_date = CURDATE()`,
            [req.session.user.id]
        );

        res.json({
            message: "Water intake updated successfully",
            glasses: rows[0].glasses
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to update water intake"
        });
    }
});
// NUTRITION - Get today's logged meals
app.get("/api/nutrition", requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT meal_id FROM nutrition_logs
             WHERE user_id = ? AND log_date = CURDATE()`,
            [req.session.user.id]
        );

        res.json({
            meals: rows.map(row => row.meal_id)
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve meals"
        });
    }
});

// NUTRITION - Log a meal
app.post("/api/nutrition", requireAuth, async (req, res) => {
    try {
        const { meal_id } = req.body;

        if (
            typeof meal_id !== "string" ||
            !meal_id.trim() ||
            meal_id.length > 100
        ) {
            return res.status(400).json({
                message: "Invalid meal ID"
            });
        }

        await db.execute(
            `INSERT INTO nutrition_logs
             (user_id, meal_id, log_date)
             VALUES (?, ?, CURDATE())
             ON DUPLICATE KEY UPDATE meal_id = meal_id`,
            [req.session.user.id, meal_id.trim()]
        );

        res.json({
            message: "Meal logged successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to log meal"
        });
    }
});

// NUTRITION - Remove a logged meal
app.delete("/api/nutrition/:mealId", requireAuth, async (req, res) => {
    try {
        await db.execute(
            `DELETE FROM nutrition_logs
             WHERE user_id = ?
             AND meal_id = ?
             AND log_date = CURDATE()`,
            [req.session.user.id, req.params.mealId]
        );

        res.json({
            message: "Meal removed successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to remove meal"
        });
    }
});
// PROGRESS - Get user's weight history
app.get("/api/progress", requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, weight,
             DATE_FORMAT(log_date, '%Y-%m-%d') AS log_date
             FROM progress_logs
             WHERE user_id = ?
             ORDER BY log_date ASC`,
            [req.session.user.id]
        );

        res.json({
            progress: rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve progress"
        });
    }
});

// PROGRESS - Save today's weight
app.post("/api/progress", requireAuth, async (req, res) => {
    try {
        const { weight } = req.body;

        if (
            typeof weight !== "number" ||
            !Number.isFinite(weight) ||
            weight <= 0 ||
            weight > 9999.99
        ) {
            return res.status(400).json({
                message: "Please enter a valid weight"
            });
        }

        await db.execute(
            `INSERT INTO progress_logs
             (user_id, weight, log_date)
             VALUES (?, ?, CURDATE())
             ON DUPLICATE KEY UPDATE weight = ?`,
            [req.session.user.id, weight, weight]
        );

        res.json({
            message: "Progress saved successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to save progress"
        });
    }
});

// PROGRESS - Delete a weight entry
app.delete("/api/progress/:id", requireAuth, async (req, res) => {
    try {
        const [result] = await db.execute(
            `DELETE FROM progress_logs
             WHERE id = ? AND user_id = ?`,
            [req.params.id, req.session.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Progress entry not found"
            });
        }

        res.json({
            message: "Progress entry deleted successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to delete progress"
        });
    }
});
// GOALS - Get all user goals
app.get("/api/goals", requireAuth, async (req, res) => {
    try {
        const [goals] = await db.execute(
            "SELECT * FROM goals WHERE user_id = ? ORDER BY id DESC",
            [req.session.user.id]
        );

        res.json({ goals });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve goals"
        });
    }
});

// GOALS - Create a new goal
app.post("/api/goals", requireAuth, async (req, res) => {
    try {
        const { title, target, unit } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 150 ||
            typeof target !== "number" ||
            !Number.isFinite(target) ||
            target < 0.01 ||
            target > 99999999.99 ||
            (unit != null &&
                (typeof unit !== "string" || unit.length > 50))
        ) {
            return res.status(400).json({
                message: "Please enter valid goal details"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO goals
             (user_id, title, target, current_value, unit, completed)
             VALUES (?, ?, ?, 0, ?, FALSE)`,
            [
                req.session.user.id,
                title.trim(),
                target,
                unit || null
            ]
        );

        res.status(201).json({
            message: "Goal created successfully",
            id: result.insertId
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to create goal"
        });
    }
});

// GOALS - Update goal progress
app.put("/api/goals/:id", requireAuth, async (req, res) => {
    try {
        const { current_value } = req.body;

        if (
            typeof current_value !== "number" ||
            !Number.isFinite(current_value) ||
            current_value < 0 ||
            current_value > 99999999.99
        ) {
            return res.status(400).json({
                message: "Invalid progress value"
            });
        }

        const [result] = await db.execute(
            `UPDATE goals
             SET current_value = ?,
                 completed = (CAST(? AS DECIMAL(10,2)) >= target)
             WHERE id = ? AND user_id = ?`,
            [
                current_value,
                current_value,
                req.params.id,
                req.session.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Goal not found"
            });
        }

        res.json({
            message: "Goal updated successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to update goal"
        });
    }
});

// GOALS - Delete a goal
app.delete("/api/goals/:id", requireAuth, async (req, res) => {
    try {
        const [result] = await db.execute(
            "DELETE FROM goals WHERE id = ? AND user_id = ?",
            [req.params.id, req.session.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Goal not found"
            });
        }

        res.json({
            message: "Goal deleted successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to delete goal"
        });
    }
});
// DASHBOARD - Get user statistics
app.get("/api/dashboard", requireAuth, async (req, res) => {
    try {
        const userId = req.session.user.id;

        // Workouts completed this week
        const [workoutRows] = await db.execute(
            `SELECT WEEKDAY(created_at) AS day_index,
                    COUNT(*) AS total
             FROM workouts
             WHERE user_id = ?
             AND created_at >= DATE_SUB(
                 CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY
             )
             AND created_at < DATE_ADD(CURDATE(), INTERVAL 1 DAY)
             GROUP BY WEEKDAY(created_at)`,
            [userId]
        );

        const weeklyActivity = [0, 0, 0, 0, 0, 0, 0];

        workoutRows.forEach(row => {
            weeklyActivity[row.day_index] = Number(row.total);
        });

        const workoutCount = weeklyActivity.reduce(
            (sum, count) => sum + count, 0
        );

        // Today's logged meals
        const [mealRows] = await db.execute(
            `SELECT meal_id FROM nutrition_logs
             WHERE user_id = ?
             AND log_date = CURDATE()`,
            [userId]
        );

        // Latest weight records
        const [weightRows] = await db.execute(
            `SELECT weight FROM progress_logs
             WHERE user_id = ?
             ORDER BY log_date DESC, id DESC
             LIMIT 2`,
            [userId]
        );

        const latestWeight = weightRows.length > 0
            ? Number(weightRows[0].weight)
            : null;

        const weightChange = weightRows.length > 1
            ? Number(weightRows[0].weight) -
              Number(weightRows[1].weight)
            : null;

        res.json({
            workoutCount,
            weeklyActivity,
            meals: mealRows.map(row => row.meal_id),
            latestWeight,
            weightChange
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve dashboard statistics"
        });
    }
});

// DAILY TASKS - Get today's tasks
app.get("/api/tasks", requireAuth, async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, title, completed
             FROM daily_tasks
             WHERE user_id = ?
             AND task_date = CURDATE()
             ORDER BY id ASC`,
            [req.session.user.id]
        );

        res.json({
            tasks: rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to retrieve tasks"
        });
    }
});

// DAILY TASKS - Add a new task
app.post("/api/tasks", requireAuth, async (req, res) => {
    try {
        const { title } = req.body;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 255
        ) {
            return res.status(400).json({
                message: "Invalid task title"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO daily_tasks
             (user_id, title, completed, task_date)
             VALUES (?, ?, FALSE, CURDATE())`,
            [req.session.user.id, title.trim()]
        );

        res.status(201).json({
            message: "Task added successfully",
            task: {
                id: result.insertId,
                title: title.trim(),
                completed: false
            }
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to add task"
        });
    }
});

// DAILY TASKS - Update task completion
app.put("/api/tasks/:id", requireAuth, async (req, res) => {
    try {
        const { completed } = req.body;

        if (typeof completed !== "boolean") {
            return res.status(400).json({
                message: "Invalid completion status"
            });
        }

        const [result] = await db.execute(
            `UPDATE daily_tasks
             SET completed = ?
             WHERE id = ?
             AND user_id = ?
             AND task_date = CURDATE()`,
            [
                completed ? 1 : 0,
                req.params.id,
                req.session.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task updated successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to update task"
        });
    }
});

// DAILY TASKS - Delete a task
app.delete("/api/tasks/:id", requireAuth, async (req, res) => {
    try {
        const [result] = await db.execute(
            `DELETE FROM daily_tasks
             WHERE id = ?
             AND user_id = ?
             AND task_date = CURDATE()`,
            [
                req.params.id,
                req.session.user.id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: "Failed to delete task"
        });
    }
});
// Handle unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API endpoint not found"
    });
});

// Serve React frontend in production
if (isProduction) {
    const frontendPath = path.join(__dirname, "../dist");

    app.use(express.static(frontendPath));

    app.get("/{*splat}", (req, res) => {
        res.sendFile(path.join(frontendPath, "index.html"));
    });
} else {
    app.get("/", (req, res) => {
        res.send("GlowUp backend is running!");
    });
}

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`GlowUp server running on port ${PORT}`);
});