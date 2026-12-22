import { Router } from 'express';
import { refreshToken, storeToken } from '../controller/AuthController';

const authRouter = Router();

authRouter.put('/store-token', storeToken);
authRouter.put('/refresh-token', refreshToken);

export default authRouter;
