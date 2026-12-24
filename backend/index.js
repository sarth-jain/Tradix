require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const passport = require("passport");

const { HoldingsModel } = require("./model/HoldingsModel.js");
const {PositionsModel} = require("./model/PositionsModel.js");
const {OrdersModel} = require('./model/OrdersModel');
const {UsersModel} = require("./model/UsersModel");

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

const app = express ();

app.use(cors());
app.use(bodyParser.json());
app.use(passport.initialize());
passport.use(UsersModel.createStrategy());

// app.get("/addHoldings", async(req, res) => {
//     let tempHoldings = [
//     {
//         name: "BHARTIARTL",
//         qty: 2,
//         avg: 538.05,
//         price: 541.15,
//         net: "+0.58%",
//         day: "+2.99%",
//     },
//     {
//         name: "HDFCBANK",
//         qty: 2,
//         avg: 1383.4,
//         price: 1522.35,
//         net: "+10.04%",
//         day: "+0.11%",
//     },
//     {
//         name: "HINDUNILVR",
//         qty: 1,
//         avg: 2335.85,
//         price: 2417.4,
//         net: "+3.49%",
//         day: "+0.21%",
//     },
//     {
//         name: "INFY",
//         qty: 1,
//         avg: 1350.5,
//         price: 1555.45,
//         net: "+15.18%",
//         day: "-1.60%",
//         isLoss: true,
//     },
//     {
//         name: "ITC",
//         qty: 5,
//         avg: 202.0,
//         price: 207.9,
//         net: "+2.92%",
//         day: "+0.80%",
//     },
//     {
//         name: "KPITTECH",
//         qty: 5,
//         avg: 250.3,
//         price: 266.45,
//         net: "+6.45%",
//         day: "+3.54%",
//     },
//     {
//         name: "M&M",
//         qty: 2,
//         avg: 809.9,
//         price: 779.8,
//         net: "-3.72%",
//         day: "-0.01%",
//         isLoss: true,
//     },
//     {
//         name: "RELIANCE",
//         qty: 1,
//         avg: 2193.7,
//         price: 2112.4,
//         net: "-3.71%",
//         day: "+1.44%",
//     },
//     {
//         name: "SBIN",
//         qty: 4,
//         avg: 324.35,
//         price: 430.2,
//         net: "+32.63%",
//         day: "-0.34%",
//         isLoss: true,
//     },
//     {
//         name: "SGBMAY29",
//         qty: 2,
//         avg: 4727.0,
//         price: 4719.0,
//         net: "-0.17%",
//         day: "+0.15%",
//     },
//     {
//         name: "TATAPOWER",
//         qty: 5,
//         avg: 104.2,
//         price: 124.15,
//         net: "+19.15%",
//         day: "-0.24%",
//         isLoss: true,
//     },
//     {
//         name: "TCS",
//         qty: 1,
//         avg: 3041.7,
//         price: 3194.8,
//         net: "+5.03%",
//         day: "-0.25%",
//         isLoss: true,
//     },
//     {
//         name: "WIPRO",
//         qty: 4,
//         avg: 489.3,
//         price: 577.75,
//         net: "+18.08%",
//         day: "+0.32%",
//     },
//     ];

//     tempHoldings.forEach((item) => {
//         let newHolding = new HoldingsModel({
//             name: item.name,
//             qty: item.qty,
//             avg: item.avg,
//             price: item.price,
//             net: item.net,
//             day: item.day,
//         });

//         newHolding.save();
//     });
//     res.send("DONE");
// });

 
// app.get("/addPositions", async(req, res) => {
//     let tempPositions = [
//   {
//     product: "CNC",
//     name: "EVEREADY",
//     qty: 2,
//     avg: 316.27,
//     price: 312.35,
//     net: "+0.58%",
//     day: "-1.24%",
//     isLoss: true,
//   },
//   {
//     product: "CNC",
//     name: "JUBLFOOD",
//     qty: 1,
//     avg: 3124.75,
//     price: 3082.65,
//     net: "+10.04%",
//     day: "-1.35%",
//     isLoss: true,
//   },
// ];

//     tempPositions.forEach((item) => {
//         let newPosition = new PositionsModel({
//             product: item.product,
//             name: item.name,
//             qty: item.qty,
//             avg: item.avg,
//             price: item.price,
//             net: item.net,
//             day: item.day,
//             isLoss: item.isLoss,
//         });

//         newPosition.save();
//     });
//     res.send("DONE");
// });

app.get("/health", (req, res) => {
    const dbState = mongoose.connection.readyState;
    res.status(200).json({
        status: "ok",
        service: "tradix-backend",
        database: dbState === 1 ? "connected" : "disconnected",
        timestamp: new Date().toISOString(),
    });
});

app.get("/allHoldings", async (req, res, next) => {
    try {
        const allHoldings = await HoldingsModel.find({});
        res.json(allHoldings);
    } catch (err) {
        next(err);
    }
});

app.get("/allPositions", async (req, res, next) => {
    try {
        const allPositions = await PositionsModel.find({});
        res.json(allPositions);
    } catch (err) {
        next(err);
    }
});

app.get("/allOrders", async (req, res, next) => {
    try {
        const allOrders = await OrdersModel.find({});
        res.json(allOrders);
    } catch (err) {
        next(err);
    }
});

app.post('/newOrder', async (req, res, next) => {
    try {
        const { name, qty, price, mode } = req.body;
        const parsedQty = Number(qty);
        const parsedPrice = Number(price);

        if (!name || !Number.isFinite(parsedQty) || parsedQty <= 0 || !Number.isFinite(parsedPrice) || parsedPrice < 0 || !["BUY", "SELL"].includes(mode)) {
            return res.status(400).json({ message: "Invalid order parameters." });
        }

        const newOrder = new OrdersModel({
            name: String(name).trim().toUpperCase(),
            qty: parsedQty,
            price: parsedPrice,
            mode,
        });

        await newOrder.save();

        res.status(201).json({ message: "Order saved!", order: newOrder });
    } catch (err) {
        next(err);
    }
});

app.post("/register", async (req, res) => {
    const { name, email, phone, pan, password } = req.body;

    if (!name || !email || !phone || !pan || !password) {
        return res.status(400).json({ message: "All fields are required." });
    }

    try {
        const newUser = new UsersModel({ name, email, phone, pan });
        const registeredUser = await UsersModel.register(newUser, password);

        return res.status(201).json({
            message: "Account created successfully.",
            user: {
                id: registeredUser._id,
                name: registeredUser.name,
                email: registeredUser.email,
                phone: registeredUser.phone,
                pan: registeredUser.pan,
            },
        });
    } catch (err) {
        if (err.name === "UserExistsError" || err.code === 11000) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }
        return res.status(500).json({ message: err.message || "Registration failed." });
    }
});

app.post("/login", (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    passport.authenticate("local", { session: false }, (err, user, info) => {
        if (err) {
            return next(err);
        }
        if (!user) {
            return res.status(401).json({ message: info?.message || "Invalid email or password." });
        }
        return res.status(200).json({
            message: "Login successful.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                pan: user.pan,
            },
        });
    })(req, res, next);
});

app.use((req, res) => {
    res.status(404).json({ message: "Route not found." });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error.",
    });
});

async function startServer() {
    try {
        if (uri) {
            await mongoose.connect(uri);
            console.log("DB connected");
        } else {
            console.warn("MONGO_URL not set; starting server without database connection.");
        }
        app.listen(PORT, () => {
            console.log(`App started on port ${PORT}`);
        });
    } catch (err) {
        console.error("Failed to connect to MongoDB:", err.message);
        process.exit(1);
    }
}

startServer();
