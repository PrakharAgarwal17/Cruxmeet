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
      return res.status(400).json({ message: "Either Email or Password is incorrect" });
    }

    if (!searchEmail.password) {
  return res.status(400).json({
    message: "This account was created with Google. Please sign in using Google.",
  });
}

    const isMatch = await bcrypt.compare(password, searchEmail.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Either Email or Password is incorrect" });
    }
    const token = jwt.sign(
      { id: searchEmail._id},
      process.env.JWT_PASS_KEY,
    );
    if (rememberMe) {
      res.cookie("token", token, {
        httpOnly: true,
  secure: true,
  sameSite: "none",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });
    } else {
      res.cookie("token", token, {
        httpOnly: true,
  secure: true,
  sameSite: "none",
      });
    }
    return res.status(200).json({ message: "Sign in successful",profileStatus: searchEmail.existingProfile });
  } catch (err) {
    console.log(err);
    return res.status(404).json({ message: "Something went wrong" });
  }
}

export async function SignUp(req, res) {
  try {
    const { email, password, confirmPassword, rememberMe } = req.body;
    if (!email || !password|| !confirmPassword) {
      return res.status(400).json({ message: "All fields need to be filled" });
    }
    
    if(password!==confirmPassword){
      return res.status(400).json({message:"Password doesnt match"})
    }
    
    const existingUser = await userModel.findOne({ email });
    
    if (existingUser) {
      return res.status(401).json({ message: "User already exists" });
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
            <div style="
      font-family: Arial, sans-serif;
      background-color: #f4f6f8;
      padding: 20px;
    ">
      <table width="100%" cellpadding="0" cellspacing="0">
        <tr>
          <td align="center">
            <table width="400" cellpadding="0" cellspacing="0" style="
              background: #ffffff;
              border-radius: 8px;
              padding: 20px;
            ">
              <tr>
                <td style="text-align: center;">
                  <h2 style="color: #333;">Converza</h2>
                  <p style="color: #555; font-size: 14px;">
                    Your OTP is
                  </p>

                  <div style="
                    font-size: 28px;
                    font-weight: bold;
                    letter-spacing: 6px;
                    background: #f0f4ff;
                    padding: 12px 20px;
                    border-radius: 6px;
                    color: #1a73e8;
                    display: inline-block;
                  ">
                    ${otp}
                  </div>
                   <p style="
                    margin-top: 20px;
                    color: #777;
                    font-size: 12px;
                  ">
                    This OTP is valid for 5 minutes.
                  </p>

                  <p style="
                    margin-top: 10px;
                    color: #999;
                    font-size: 11px;
                  ">
                    Please do not share this OTP with anyone.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>`,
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
      { id: createUser._id },
      process.env.JWT_PASS_KEY,
    );

    if (data.rememberMe) {
      res.cookie("token", token, {
        httpOnly: true,
  secure: true,
  sameSite: "none",
        maxAge: 24 * 30 * 60 * 60 * 1000,
      });
      
    } else {
      res.cookie("token", token, {
        httpOnly: true,
  secure: true,
  sameSite: "none",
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
  secure: true,
  sameSite: "none",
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
    const user=req.user
    const email=user.email

    const token=jwt.sign({id:user._id},process.env.JWT_PASS_KEY)

    res.cookie("token",token,{
      httpOnly: true,
      secure: true,
      sameSite: "none",
    })
    return res.redirect(`${process.env.FRONTEND_URL}/profile`)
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

export async function checkAuth(req,res){
  try{
      const token=req.cookies.token
      if(!token){
        return res.status(200).json({valid:false})
      }
      const verifyUser=jwt.verify(token,process.env.JWT_PASS_KEY)
      const user=await userModel.findOne({_id:verifyUser.id}).select("_id")
      if(!user){
        return res.status(200).json({valid:false})
      }
      return res.status(200).json({valid:true})
  } catch(err){
      console.log(err)
      return res.status(500).json({message:"Something went wrong"})
  }
}