import { Request, Router } from "express";
import { UserController } from "./controllers/user-controller";
import { TwoFaController } from "./controllers/two-fa-controller";
import { tokenVerification } from "./middlewares/token-verification";

export function buildRoutes(
  userController: UserController,
  twoFaController: TwoFaController,
) {

  const router = Router()

  router.post("/register", userController.register);

  router.post('/2fa/setup', tokenVerification, twoFaController.setup2FaDevice)

  // ==== Test only: check in-memory data
  router.get('/users', userController.getUsers)
  router.get('/user/:id', userController.getUser);
  router.get('/2fa/providers', tokenVerification, twoFaController.getAll2FaProviders);
  router.get('/2fa/sessions', tokenVerification, twoFaController.getAllUserSessions);

  return router;
};
