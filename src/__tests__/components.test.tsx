import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import PatientBanner from "../components/PatientBanner";

describe("PatientBanner", () => {
  it("displays patient name, DOB, and MRN", () => {
    render(
      <PatientBanner
        patient={{
          id: "abc",
          name: "Smith, John A",
          birthDate: "1980-05-15",
          mrn: "MRN12345",
        }}
      />
    );
    expect(screen.getByText("Smith, John A")).toBeInTheDocument();
    expect(screen.getByText(/1980-05-15/)).toBeInTheDocument();
    expect(screen.getByText(/MRN12345/)).toBeInTheDocument();
  });
});
