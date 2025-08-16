import { Response } from "express";


export enum RESPONSE_STATUS {
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  INTERNAL_SERVER_ERROR = 500
}


const DefaultErroMessages: Record<RESPONSE_STATUS, string> = {
  [RESPONSE_STATUS.BAD_REQUEST]: "Bad Request",
  [RESPONSE_STATUS.UNAUTHORIZED]: "Unauthorized",
  [RESPONSE_STATUS.FORBIDDEN]: "Forbidden",
  [RESPONSE_STATUS.NOT_FOUND]: "Not Found",
  [RESPONSE_STATUS.INTERNAL_SERVER_ERROR]: "Internal Server Error"
}

export function handleResponse({
  res, status, message
}: {
  res: Response,
  status: RESPONSE_STATUS,
  message?: string
}) {
  res
    .status(status)
    .json({
      message: message ?? DefaultErroMessages?.[status] ?? "Unknown Error",
    });
  return
}