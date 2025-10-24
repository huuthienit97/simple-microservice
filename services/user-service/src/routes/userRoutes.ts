import { Router } from 'express';
import { UserController } from '../controllers/userController';

export function createUserRoutes(userController: UserController): Router {
  const router = Router();

  // GET /users - Get all users with filtering and pagination
  router.get('/', (req, res) => {
    userController.getUsers(req, res);
  });

  // GET /users/count - Get user count with filtering
  router.get('/count', (req, res) => {
    userController.getUserCount(req, res);
  });

  // GET /users/:id - Get user by ID
  router.get('/:id', (req, res) => {
    userController.getUserById(req, res);
  });

  // POST /users - Create new user
  router.post('/', (req, res) => {
    userController.createUser(req, res);
  });

  // PUT /users/:id - Update user by ID
  router.put('/:id', (req, res) => {
    userController.updateUser(req, res);
  });

  // DELETE /users/:id - Delete user by ID (soft delete)
  router.delete('/:id', (req, res) => {
    userController.deleteUser(req, res);
  });

  // GET /users/profile - Get current user profile
  router.get('/profile', (req, res) => {
    userController.getUserProfile(req, res);
  });

  // PUT /users/profile - Update current user profile
  router.put('/profile', (req, res) => {
    userController.updateUserProfile(req, res);
  });

  return router;
}
