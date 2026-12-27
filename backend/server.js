const express = require("express");
const app = express();
const cors = require("cors");


// middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res)=>{
    res.status(200).json({
        success: true,
        message: "Welcome to MINDORA API"
    });
});

//Sever port
const PORT = process.env.PORT || 5000;

// Start Server 
app.listen(PORT, ()=> {

    console.log(`MINDORA Server running on port ${PORT}`)
})