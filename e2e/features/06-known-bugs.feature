@known-bug
Feature: Known bugs
  These describe the correct behaviour, so they fail until each bug is fixed.
  Once one passes, move it to the feature it belongs to.

  @backend
  Scenario: A deleted item stays deleted
    Given a bill with "Pizza" for "300.00" and "Cola" for "100.00"
    When Asha deletes "Cola"
    And Asha refreshes the page
    Then Asha does not see "Cola"
    And Asha sees the bill total "360.00"

  @backend
  Scenario: A bill without tax can be edited
    Given a bill without tax for 1 "Pizza" costing "300.00"
    When Asha changes the service charge to "20"
    Then Asha sees the service charge as "20.00"
    When Asha refreshes the page
    Then Asha sees the bill total "320.00"

  @backend
  Scenario Outline: Portions add up to the item price when Gemini says "<price>"
    Given a bill without tax for 3 "Momos" costing "<price>"
    When Asha joins the bill
    And Asha claims all 3 portions of "Momos"
    Then Asha sees that Asha owes "100.00"

    Examples:
      | price  |
      | 100.00 |
      | 100    |

  @backend
  Scenario: Shares of one item add up to its price
    Given a bill without tax for 1 "Pizza" costing "100.00"
    When Asha joins the bill
    And Ravi joins the bill
    And Meera joins the bill
    And Asha claims "Pizza"
    And Ravi claims "Pizza"
    And Meera claims "Pizza"
    Then Meera sees the shares add up to "100.00"

  @frontend
  Scenario Outline: Show an error when it is not possible to <action>
    Given a bill with "Pizza" for "300.00" and "Cola" for "100.00"
    And Asha joins the bill
    When saving stops working for Asha
    And Asha tries to <action>
    Then Asha sees an error message

    Examples:
      | action |
      | join   |
      | claim  |
      | save   |

  @frontend
  Scenario: See what friends claim without refreshing
    Given a bill with "Pizza" for "300.00" and "Cola" for "100.00"
    When Ravi opens the bill
    And Asha joins the bill
    And Asha claims "Pizza"
    Then Ravi sees "Pizza" claimed by "Asha" within 10 seconds without refreshing
