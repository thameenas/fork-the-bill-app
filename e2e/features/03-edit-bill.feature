Feature: Correct a bill
  The scan is not always right, so anyone can fix the bill.

  Background:
    # This bill also has 40.00 tax and 20.00 service charge
    Given a bill with "Pizza" for "300.00" and "Cola" for "100.00"
    And Asha joins the bill
    And Asha claims "Pizza"

  Scenario: Change an item without losing its claims
    When Asha changes "Pizza" to "Large Pizza" costing "500"
    And Asha refreshes the page
    Then Asha sees "Large Pizza" claimed by "Asha"
    And Asha sees the bill total "660.00"
    # 500 of 600, so 5/6 of the tax and service charge: 500 + 33.33 + 16.67
    And Asha sees that Asha owes "550.00"

  Scenario: Add a missing item
    When Asha adds 2 "Coffee" costing "120" in total
    And Asha refreshes the page
    Then Asha sees these items:
      | name   | price  | portion |
      | Pizza  | 300.00 |         |
      | Cola   | 100.00 |         |
      | Coffee | 60.00  | 1 of 2  |
      | Coffee | 60.00  | 2 of 2  |
    And Asha sees the bill total "580.00"

  Scenario Outline: Change the <charge>
    When Asha changes the <charge> to "80"
    Then Asha sees the <charge> as "80.00"
    When Asha refreshes the page
    Then Asha sees the <charge> as "80.00"
    And Asha sees the bill total "<total>"
    And Asha sees that Asha owes "<owes>"

    Examples:
      | charge         | total  | owes   |
      | tax            | 500.00 | 375.00 |
      | service charge | 520.00 | 390.00 |
      | discount       | 380.00 | 285.00 |
