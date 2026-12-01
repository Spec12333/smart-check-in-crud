import prisma from "../db.js";
import bcrypt from "bcrypt";
import type { Role } from "../../generated/prisma/enums.js";

type CreateUserBody = {
  name: string;
  email: string;
  password: string;
  role?: Role;
};

type UpdateUserBody = Partial<CreateUserBody>; // partial makes all fields optional 

export const createUser = async (data: CreateUserBody) => {
  const hashedPassword = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: {
      ...data,
      password: hashedPassword,
    },
    omit: {
      password: true,
    },
  });
};

export const getUsers = async () => {
  return prisma.user.findMany({
    omit: {
      password: true,
    },
  });
};


export const getUserById = async (id : number) => {
    return prisma.user.findUnique({
        where : {
            id : id,
        },
        omit : {
            password : true,
        }
    })
}

export const updateUser = async (id : number, data : UpdateUserBody) => {
    const updateData = {...data};

    if (data.password !== undefined) {
        updateData.password = await bcrypt.hash(data.password, 10);
    }

    return prisma.user.update({
        where : {
            id : id
        },
        data : updateData,
        omit : {
            password : true
        }
    })
}

export const deleteUser = async (id : number) => {
    return prisma.user.delete({
        where : {
            id : id,
        },
        select : {
            password : true
        }
    })
}