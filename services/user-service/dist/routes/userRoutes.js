"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUserRoutes = createUserRoutes;
const express_1 = require("express");
function createUserRoutes(userController) {
    const router = (0, express_1.Router)();
    router.get('/', (req, res) => {
        userController.getUsers(req, res);
    });
    router.get('/count', (req, res) => {
        userController.getUserCount(req, res);
    });
    router.get('/:id', (req, res) => {
        userController.getUserById(req, res);
    });
    router.post('/', (req, res) => {
        userController.createUser(req, res);
    });
    router.put('/:id', (req, res) => {
        userController.updateUser(req, res);
    });
    router.delete('/:id', (req, res) => {
        userController.deleteUser(req, res);
    });
    router.get('/profile', (req, res) => {
        userController.getUserProfile(req, res);
    });
    router.put('/profile', (req, res) => {
        userController.updateUserProfile(req, res);
    });
    return router;
}
//# sourceMappingURL=userRoutes.js.map