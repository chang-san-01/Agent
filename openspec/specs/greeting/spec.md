# greeting Specification

## Purpose

Provide a simple, deterministic greeting message for a named person while rejecting empty or whitespace-only names.

## Requirements

### Requirement: Greet by name
The system SHALL return a greeting message that includes the provided name.

#### Scenario: Named greeting

- **WHEN** `greet("World")` is called
- **THEN** the result is `Hello, World!`

### Requirement: Reject empty name
The system SHALL reject an empty or whitespace-only name instead of returning a greeting.

#### Scenario: Empty name rejected

- **WHEN** `greet("")` is called
- **THEN** the system throws a `TypeError`
