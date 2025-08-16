import { Request, Response, NextFunction } from "express";
import { UserUsecase } from "../../usecases/user-usecase";
import { handleResponse, RESPONSE_STATUS } from "../../utils/response-helper";
import { TwoFaUseCase } from "../../usecases/two-fa-usecase";
import { Setup2FaProviderCommand, VerifyOTPCommand } from "../../domain/user-2fa";
import { SessionPurpose } from "../../domain/secret-session";


export class TwoFaController {

  constructor(private usecase: TwoFaUseCase) { }


  setup2FaDevice = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const result = await this.usecase.setup2FaProvider(req.body);
      const command: Setup2FaProviderCommand = {
        userId: id,
        providerName: req.body.providerName,
        providerType: req.body.providerType
      }
      res.status(201).json(result);

    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }

  verifyOtp = async (req: Request, res: Response) => {
    try {
      const { userId } = req as Request & { userId: string };

      const command: VerifyOTPCommand = {
        userId: userId,
        refId: req.body.refId,
        purpose: req.body.providerType as SessionPurpose,
        otp: req.body.otp,
      }
      const result = await this.usecase.verifyOtp(command);
      res.status(201).json(result);
    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }

  //  ====== test controllers
  getAll2FaProviders = async (req: Request, res: Response) => {
    try {
      const { userId } = req as Request & { userId: string };
      const result = await this.usecase.getAll2FaProviders(userId);
      res.status(200).json(result);
    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }
  getAllUserSessions = async (req: Request, res: Response) => {
    try {
      const { userId } = req as Request & { userId: string };
      const result = await this.usecase.getSecretSession(userId);
      res.status(200).json(result);
    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }

  generateOtp = async (req: Request, res: Response) => {
    try {
      const { secretToken } = req.body;
      const result = await this.usecase.getOtp(secretToken);
      res.status(201).json(result);
    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }
}