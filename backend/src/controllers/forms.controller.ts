
import { Request, Response } from "express";
import { prisma } from "../config/database";

// CREATE FORM
export const createForm = async (req: Request, res: Response) => {
  try {
    const { title, description } = (req.body ?? {}) as {
      title?: unknown;
      description?: unknown;
    };

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Form title is required",
      });
    }

    if (title.trim().length > 120) {
      return res.status(400).json({
        success: false,
        message: "Title must be 120 characters or fewer",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
    }

    if (typeof description === "string" && description.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Description must be 1000 characters or fewer",
      });
    }

    const form = await prisma.form.create({
      data: {
        title: title.trim(),
        description:
          typeof description === "string"
            ? description.trim() || null
            : null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Form created successfully",
      data: form,
    });
  } catch (error) {
    console.error("Create form error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create form",
    });
  }
};

// GET ALL FORMS
export const getForms = async (_req: Request, res: Response) => {
  try {
    const forms = await prisma.form.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: forms.length,
      data: forms,
    });
  } catch (error) {
    console.error("Get forms error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve forms",
    });
  }
};

// GET SINGLE FORM
export const getFormById = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const { id } = req.params;

    const form = await prisma.form.findUnique({
      where: { id },
    });

    if (!form) {
      return res.status(404).json({
        success: false,
        message: "Form not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: form,
    });
  } catch (error) {
    console.error("Get form error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve form",
    });
  }
};

// UPDATE FORM
export const updateForm = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { title, description } = (req.body ?? {}) as {
      title?: unknown;
      description?: unknown;
    };

    if (
      title === undefined &&
      description === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a title or description to update",
      });
    }

    if (
      title !== undefined &&
      (typeof title !== "string" || !title.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Title must be a non-empty string",
      });
    }

    if (typeof title === "string" && title.trim().length > 120) {
      return res.status(400).json({
        success: false,
        message: "Title must be 120 characters or fewer",
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be a string or null",
      });
    }

    if (typeof description === "string" && description.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Description must be 1000 characters or fewer",
      });
    }

    const form = await prisma.form.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: (title as string).trim() }),
        ...(description !== undefined && {
          description:
            typeof description === "string"
              ? description.trim() || null
              : null,
        }),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Form updated successfully",
      data: form,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Form not found",
      });
    }

    console.error("Update form error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update form",
    });
  }
};

// DELETE FORM
export const deleteForm = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const { id } = req.params;

    await prisma.form.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Form deleted successfully",
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        success: false,
        message: "Form not found",
      });
    }

    console.error("Delete form error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete form",
    });
  }
};
