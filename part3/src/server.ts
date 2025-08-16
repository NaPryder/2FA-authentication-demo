import cors from 'cors';
import express from 'express';

import config from "./config/config"
import { buildRoutes } from './infrastructures/routes';
import { UserController } from './infrastructures/controllers/user-controller';
import { InMemoryUserRepository } from './infrastructures/repositories/in-memory-user-repository';
import { UserUsecase } from './usecases/user-usecase';
import { TwoFaController } from './infrastructures/controllers/two-fa-controller';
import { TwoFaUseCase } from './usecases/two-fa-usecase';
import { InMemoryUser2FaRepository } from './infrastructures/repositories/in-memory-user-2fa-providers-repository';
import { InMemorySecretSessionRepository } from './infrastructures/repositories/in-memory-secret-session-repository';

const app = express();

app.use(express.json());
app.use(cors({
    origin: '*',
}))

app.get('/', (req, res) => {
    return res.status(200).send('OK')
})


// Dependency Injection
const userRepository = new InMemoryUserRepository()
const userUsecase = new UserUsecase(userRepository)
const userController = new UserController(userUsecase)

const user2FaRepository = new InMemoryUser2FaRepository()
const sessionRepository = new InMemorySecretSessionRepository()
const twoFaUseCase = new TwoFaUseCase(user2FaRepository, sessionRepository)
const twoFaController = new TwoFaController(twoFaUseCase)

app.use("/api/v1", buildRoutes(userController, twoFaController));

app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
})