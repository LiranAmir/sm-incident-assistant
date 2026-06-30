import { describe, test, expect } from "vitest";
import { createSubscriptionSchema } from "../create-subscription.js";

describe("Create Subscription Schema", () => {
  const validInput = {
    body: {
      accountId: "7b843c5f-c63e-4ae6-bd66-5f29312b4205",
      subscriptionName: "Prod Sub",
    },
  };

  test("valid input has no errors", () => {
    const validationResult = createSubscriptionSchema.validate(validInput);
    expect(validationResult.error).toBeUndefined();
  });

  test("body is required", () => {
    const { error } = createSubscriptionSchema.validate({
      params: { key: "value" },
    });
    expect(error?.message).toBe('"body" is required');
  });

  test("account id must be a uuid", () => {
    const { error } = createSubscriptionSchema.validate({
      body: {
        ...validInput.body,
        accountId: "not a uuid",
      },
    });

    expect(error?.message).toBe('"body.accountId" must be a valid GUID');
  });
});
