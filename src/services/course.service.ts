import prisma from "../db.js";
import bcrypt from "bcrypt";
import type { Role } from "../../generated/prisma/enums.js";

type CreateCourseBody = {
    name : string,
    description ?: string,
}

type UpdateCourseBody = Partial<CreateCourseBody>;

export const createCourse = async (data : CreateCourseBody) => {
    return prisma.course.create({
        data
    })
}

export const getCourses = async () => {
    return prisma.course.findMany();
}

export const getCourseById = async (id : number) => {
    return prisma.course.findUnique({
        where : {
            id : id
        }
    })
}

export const updateCourse = async (id : number, data : UpdateCourseBody) => {
    const updateData = {...data};

    return prisma.course.update({
        where : {
            id : id
        },
        data : updateData
    })
}

export const deleteCourse = async (id : number) => {
    return prisma.course.delete({
        where : {
            id : id
        }
    });
}