import { Request, Response, NextFunction } from "express";
import { UserUsecase } from "../../usecases/user-usecase";
import { handleResponse, RESPONSE_STATUS } from "../../utils/response-helper";


export class UserController {

  constructor(private usecase: UserUsecase) { }


  getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await this.usecase.getUsers();
      res.status(200).json(users);
    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }
  getUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const user = await this.usecase.getUser(req.params.id);
      res.status(200).json(user);
    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }

  register = async (req: Request, res: Response) => {
    try {
      const user = await this.usecase.register(req.body);
      res.status(201).json(user);
    } catch (error) {
      handleResponse({
        res,
        status: RESPONSE_STATUS.BAD_REQUEST,
        message: String(error)
      })
    }
  }
}