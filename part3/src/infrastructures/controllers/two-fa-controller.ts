import { Request, Response, NextFunction } from "express";
import { UserUsecase } from "../../usecases/user-usecase";
import { handleResponse, RESPONSE_STATUS } from "../../utils/response-helper";
import { TwoFaUseCase } from "../../usecases/two-fa-usecase";
import { Setup2FaDeviceCommand } from "../../domain/user-2fa";


export class TwoFaController {

  constructor(private usecase: TwoFaUseCase) { }


  setup2FaDevice = async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const result = await this.usecase.setup2FaDevice(req.body);
      const command: Setup2FaDeviceCommand = {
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
}