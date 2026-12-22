import { Response, Request } from 'express';
import { APIResponse, APIError } from '../types/types';
import { createNewUser, getUser } from '../services/User.services';

interface UserData {
  id: string;
  username: string;
  email: string;
  phone: string;
  avatar: string | undefined;
  gender: string;
  dob: string;
}

export async function getCurrentUser(
  req: Request<{ id: string }, any, UserData>,
  res: Response<APIResponse<UserData> | APIError>
) {
  try {
    const id = req.params.id;

    if (!id) {
      return res.status(400).json({
        message: 'UserID is required',
      });
    }

    const user = await getUser(id);

    if (user === null) {
      const email = req.user?.email;

      if (!email) throw new Error('Cannot get user email');

      const newUser = await createNewUser(id, email);

      return res.status(201).json({
        success: true,
        data: newUser,
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: (error as Error).message,
    });
  }
}

export async function updateUserProfile(
  req: Request<{}, any, UserData>,
  res: Response<APIResponse<UserData> | APIError>
) {
  try {
    const userId = req.user?.id;
  } catch (error) {
    res.status(500).json({
      message: (error as Error).message,
    });
  }
}
