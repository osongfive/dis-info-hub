"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const focusElement = (element: HTMLElement | null) => element?.focus();

export function PrivacyRightsForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAnother, setIsAnother] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name"),
      email: formData.get("email"),
      requestType: formData.get("requestType"),
      details: formData.get("details")
    };

    try {
      const response = await fetch("/api/privacy-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Failed to submit");
      }

      setIsSubmitted(true);
      toast.success(<span lang="en">Privacy request submitted successfully.</span>);
    } catch (error) {
      toast.error(<span lang="en">Failed to submit request. Please try again or email 2029jalee@dis.sc.kr directly.</span>);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="rounded-xl border border-success/40 p-6 sm:p-8">
        <h3 tabIndex={-1} ref={focusElement} className="outline-none mb-2 text-xl font-bold text-success">Request Received</h3>
        <p>
          Your request has been received. The developer of this site will respond within 10 days. Questions: 2029jalee@dis.sc.kr.
        </p>
        <Button 
          variant="outline" 
          className="mt-6"
          onClick={() => {
            setIsSubmitted(false);
            setIsAnother(true);
          }}
        >
          Submit Another Request
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" name="name" placeholder="John Doe" autoFocus={isAnother} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input id="email" name="email" type="email" placeholder="john@example.com" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="requestType">Request Type</Label>
        <Select name="requestType" required>
          <SelectTrigger id="requestType" className="w-full">
            <SelectValue placeholder="Select a request type" />
          </SelectTrigger>
          <SelectContent lang="en">
            <SelectItem value="access">Access my data</SelectItem>
            <SelectItem value="correct">Correct my data</SelectItem>
            <SelectItem value="delete">Delete my data</SelectItem>
            <SelectItem value="suspend">Suspend processing of my data</SelectItem>
            <SelectItem value="withdraw">Withdraw consent</SelectItem>
            <SelectItem value="explanation">Request explanation of automated decision</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="details">Additional Details (Optional)</Label>
        <Textarea 
          id="details" 
          name="details" 
          placeholder="Please provide any additional information that may help us process your request..."
          className="min-h-[120px]"
        />
      </div>

      <div className="flex items-start space-x-3 space-y-0">
        <Checkbox id="confirm" required className="mt-1" />
        <Label htmlFor="confirm" className="text-sm font-normal leading-relaxed text-muted-foreground">
          I confirm I am the data subject or a legal guardian of the data subject making this request.
        </Label>
      </div>

      <Button type="submit" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? "Submitting..." : "Submit Privacy Request"}
      </Button>
      
      <div className="mt-8 border-t border-border pt-5 text-sm text-muted-foreground">
        <p>
          You may also contact the PIPC directly at <a href="https://www.pipc.go.kr" target="_blank" rel="noreferrer" className="text-foreground underline">www.pipc.go.kr</a> 
          or the KISA Infringement Report Centre at <a href="https://privacy.kisa.or.kr" target="_blank" rel="noreferrer" className="text-foreground underline">privacy.kisa.or.kr</a> 
          (Tel: 118).
        </p>
      </div>
    </form>
  );
}
