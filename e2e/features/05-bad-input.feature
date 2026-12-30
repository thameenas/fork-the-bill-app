Feature: Refuse bad input
  The screens do not allow these, so they are sent straight to the backend.

  Scenario: A bill without a payer name
    When the app sends a bill without a payer name
    Then it is refused with status 400 and a reason

  Scenario: A bill without items
    When the app sends a bill without items
    Then it is refused with status 400 and a reason

  Scenario: Claiming the same item twice
    Given a bill already exists
    When the same person claims the same item twice
    Then it is refused with status 400 and a reason
