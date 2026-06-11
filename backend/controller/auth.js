import userModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";

const OtpStorage = new Map();

export async function SignIn(req, res) {
  try {
    const { email, password, rememberMe } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields must be filled" });
    }
    const searchEmail = await userModel.findOne({ email });
    if (!searchEmail) {
      return res.status(400).json({ message: "Email not found" });
    }
    const isMatch = await bcrypt.compare(password, searchEmail.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }
    const token = jwt.sign(
      { id: searchEmail._id, email },
      process.env.JWT_PASS_KEY,
    );
    if (rememberMe) {
      res.cookie("token", token, {
        httpOnly: true,
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });
    } else {
      res.cookie("token", token, {
        httpOnly: true,
      });
    }
    return res.status(200).json({ message: "Sign in successful" });
  } catch (err) {
    console.log(err);
    return res.status(404).json({ message: "Something went wrong" });
  }
}

export async function SignUp(req, res) {
  try {
    const { email, password, rememberMe } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields need to be filled" });
    }

    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      return res.status(500).json({ message: "User already exists" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "Your OTP to signup in Cruxmeet",
      html: `
            <h2>Password Reset Request</h2>
            <p>Your OTP is:</p>
            <h1>${otp}</h1>
            <p>This OTP will expire in 5 minutes.</p>
        `,
    });
    OtpStorage.set(email, {
      otp,
      email,
      password,
      rememberMe,
    });
    return res.status(200).json({ message: "Next up verify otp" });
  } catch (err) {
    console.log(err);
    return res.status(404).json({ message: "Something went wrong" });
  }
}

export async function VerifyOtp(req, res) {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: "Please enter all fields" });
    }

    const data = OtpStorage.get(email);

    if (!data) {
      return res.status(400).json({
        message: "OTP expired or not found",
      });
    }
    console.log(data);
    if (Number(otp) !== data.otp) {
      return res.status(400).json({ message: "Incorrect OTP" });
    }

    const newPass = await bcrypt.hash(data.password, 10);

    const createUser = await userModel.create({
      email: data.email,
      password: newPass,
      isVerified: true,
    });
    const token = jwt.sign(
      { id: createUser._id, email: data.email },
      process.env.JWT_PASS_KEY,
    );

    if (data.rememberMe) {
      res.cookie("token", token, {
        httpOnly: true,
        maxAge: 24 * 30 * 60 * 60 * 1000,
      });
    } else {
      res.cookie("token", token, {
        httpOnly: true,
      });
    }
    OtpStorage.delete(email);
    return res.status(200).json({ message: "User created successfully" });
  } catch (err) {
    console.log(err);
    return res.status(404).json({ message: "Something went wrong" });
  }
}

export function SignOut(req, res) {
  try {
    const logout = res.cookie("token", "", {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 0,
    });

    if (!logout) {
      return res.status(500).json({ message: "not logout" });
    }

    return res.status(200).json({ message: "logout done" });

  } catch (err) {
      console.log(err)
      return res.status(500).json({message:"Something went wrong "})
  }
}

export const googleSuccess = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Google Login Successful",
      user: req.user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const googleFailure = (req, res) => {
  return res.status(401).json({
    success: false,
    message: "Google Authentication Failed",
  });
};