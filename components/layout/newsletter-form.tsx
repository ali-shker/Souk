"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

/** Visual-only signup: nothing is sent anywhere. */
export function NewsletterForm() {
  const [message, setMessage] = useState("");

  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        setMessage("Thanks! You're on the list.");
        event.currentTarget.reset();
      }}
    >
      <label htmlFor="newsletter-email" className="text-sm font-medium">
        Email address
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring md:text-sm"
        />
        <Button type="submit" className="h-11 shrink-0">
          Subscribe
        </Button>
      </div>
      <p role="status" aria-live="polite" className="min-h-5 text-sm text-muted-foreground">
        {message}
      </p>
    </form>
  );
}
