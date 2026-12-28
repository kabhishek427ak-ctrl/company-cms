/**
 * contact-message controller
 */

import { factories } from "@strapi/strapi";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default factories.createCoreController(
  "api::contact-message.contact-message",
  () => ({
    async create(ctx) {
      const body = ctx.request.body as
        | { data?: unknown }
        | undefined;

      if (
        !body ||
        typeof body.data !== "object" ||
        body.data === null ||
        Array.isArray(body.data)
      ) {
        return ctx.badRequest("Invalid request payload.");
      }

      const data = body.data as Record<string, unknown>;

      const name =
        typeof data.name === "string" ? data.name.trim() : "";

      const email =
        typeof data.email === "string"
          ? data.email.trim().toLowerCase()
          : "";

      const subject =
        typeof data.subject === "string" ? data.subject.trim() : "";

      const message =
        typeof data.message === "string" ? data.message.trim() : "";

      if (name.length < 2 || name.length > 100) {
        return ctx.badRequest(
          "Name must contain between 2 and 100 characters.",
        );
      }

      if (
        email.length > 255 ||
        !EMAIL_REGEX.test(email)
      ) {
        return ctx.badRequest("Please provide a valid email address.");
      }

      if (subject.length < 3 || subject.length > 150) {
        return ctx.badRequest(
          "Subject must contain between 3 and 150 characters.",
        );
      }

      if (message.length < 10 || message.length > 2000) {
        return ctx.badRequest(
          "Message must contain between 10 and 2000 characters.",
        );
      }

      // Store normalized values rather than the original whitespace.
      data.name = name;
      data.email = email;
      data.subject = subject;
      data.message = message;

      // Preserve Strapi's built-in create behavior and response format.
      return super.create(ctx);
    },
  }),
);