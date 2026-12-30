Feature: Upload and share a bill
  Someone pays, uploads a photo of the bill and shares the link.

  Scenario: Upload a photo of a bill
    Given Priya uploads a bill from "Spice Garden" with tax "90.00" and service charge "45.00":
      | name  | price  | quantity |
      | Pizza | 600.00 | 1        |
      | Cola  | 100.00 | 2        |
    When Asha opens the bill
    Then Asha sees the restaurant "Spice Garden" paid by "Priya"
    And Asha sees these items:
      | name  | price  | portion |
      | Pizza | 600.00 |         |
      | Cola  | 50.00  | 1 of 2  |
      | Cola  | 50.00  | 2 of 2  |
    And Asha sees the tax as "90.00"
    And Asha sees the service charge as "45.00"
    And Asha sees the bill total "835.00"

  Scenario: Upload a photo that cannot be read
    When Priya uploads a photo that cannot be read
    Then Priya is told the receipt could not be processed

  Scenario: Open a wrong link
    When someone opens a link to a bill that does not exist
    Then they see an error and a way back home

  Scenario: Share the bill
    Given a bill with "Pizza" for "300.00" and "Cola" for "100.00"
    When Asha copies the link
    Then the copied link by Asha opens the same bill
    And Asha can show a QR code
