import express from 'express';
import adminMiddleware from '../middlewares/adminMiddleware.js';
import {
  adminLogin,
  changeUserRole,
  deleteUser,
  getAdminSubmissions,
  getAnalytics,
  getDashboard,
  getSettings,
  getUsers,
  toggleBanUser,
} from '../controllers/adminController.js';

const adminRoute = express.Router();

adminRoute.post('/login', adminLogin);
adminRoute.get('/dashboard', adminMiddleware, getDashboard);
adminRoute.get('/users', adminMiddleware, getUsers);
adminRoute.patch('/users/:id/ban', adminMiddleware, toggleBanUser);
adminRoute.patch('/users/:id/role', adminMiddleware, changeUserRole);
adminRoute.delete('/users/:id', adminMiddleware, deleteUser);
adminRoute.get('/submissions', adminMiddleware, getAdminSubmissions);
adminRoute.get('/analytics', adminMiddleware, getAnalytics);
adminRoute.get('/settings', adminMiddleware, getSettings);

export default adminRoute;
