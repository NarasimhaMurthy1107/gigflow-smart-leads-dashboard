import { Request, Response } from "express";

import Lead from "../models/Lead";

export const createLead = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      name,
      email,
      status,
      source,
    } = req.body;

   const lead = await Lead.create({
  name: name as string,

  email: email as string,

  status: status as string,

  source: source as string,

  createdBy: req.user?.id as any,
});

    return res.status(201).json(lead);
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server Error",
    });
  }
};

export const getLeads = async (
  req: Request,
  res: Response
) => {
  try {
    const leads = await Lead.find();

    return res.json({
      data: leads,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server Error",
    });
  }
};

export const deleteLead = async (
  req: Request,
  res: Response
) => {
  try {
    const lead =
      await Lead.findByIdAndDelete(
        req.params.id
      );

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found",
      });
    }

    return res.json({
      message:
        "Lead deleted successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Server Error",
    });
  }
};