import type { Request, Response, NextFunction } from "express";
import * as userSevice from "../services/user.service.js"

export const createUser = async (req : Request, res : Response, next : NextFunction) => {
    try {
        const data = await userSevice.createUser(req.body);
        res.status(201).json(data);
    } catch (error) {
        next(error)
    }
};

export const getUsers = async (req : Request, res : Response, next : NextFunction) => {
    try {
        const data = await userSevice.getUsers();
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
}

export const getUserById = async (req : Request, res : Response, next : NextFunction) => {
    const id = Number(req.params.id)
    try {
        const data = await userSevice.getUserById(id);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
}

export const updateUser = async (req : Request, res : Response, next : NextFunction) => {
    const id = Number(req.params.id)
    try {
        const data = await userSevice.updateUser(id, req.body);
        res.status(200).json(data);
    } catch(error) {
        next(error);
    }
}

export const deleteUser = async (req : Request, res : Response, next : NextFunction) => {
    const id = Number(req.params.id)
    try {
        await userSevice.deleteUser(id);
        res.status(204).send()
    } catch(error) {
        next(error);
    }
}
