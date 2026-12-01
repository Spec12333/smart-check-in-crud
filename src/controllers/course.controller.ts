import type { Request, Response, NextFunction } from "express";
import * as courseService from "../services/course.service.js"

export const createCourse = async (req : Request, res : Response, next : NextFunction) => {
    try {
        const data = await courseService.createCourse(req.body);
        res.status(201).json(data);
    } catch (error) {
        next(error);
    }
}

export const getCourses = async (req : Request, res : Response, next : NextFunction) => {
    try {
        const data = await courseService.getCourses();
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
}

export const getCourseById = async (req : Request, res : Response, next : NextFunction) => {
    const id = Number(req.params.id);
    try {
        const data = await courseService.getCourseById(id);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
}

export const updateCourse = async (req : Request, res : Response, next : NextFunction) => {
    const id = Number(req.params.id);
    try {
        const data = await courseService.updateCourse(id, req.body);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
}

export const deleteCourse = async (req : Request, res : Response, next : NextFunction) => {
    const id  = Number(req.params.id);
    try {
        await courseService.deleteCourse(id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
}