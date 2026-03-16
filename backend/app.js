const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const authRoutes = require('./Routes/auth');
const dashboardRoutes = require('./Routes/dashboard');
const purchaseRoutes = require('./Routes/purchases');
const transferRoutes = require('./Routes/transfers');
const assignmentRoutes = require('./Routes/assignments');
const expenditureRoutes = require('./Routes/expenditures');

const app = express();
app.use(cors({
  origin: "https://military-asset.vercel.app"
}));
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/purchases', purchaseRoutes);
app.use('/transfers', transferRoutes);
app.use('/assignments', assignmentRoutes);
app.use('/expenditures', expenditureRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
