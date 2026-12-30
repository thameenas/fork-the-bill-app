Feature: Join a bill and claim items
  Each friend says what they had and sees what they owe.

  Background:
    # This bill also has 40.00 tax and 20.00 service charge
    Given a bill with "Pizza" for "300.00" and "Cola" for "100.00"

  Scenario: Join and be remembered
    When Asha joins the bill
    And Asha refreshes the page
    Then Asha is still joined

  Scenario: Claim an item, then change your mind
    When Asha joins the bill
    And Asha claims "Pizza"
    Then Asha sees "Pizza" claimed by "Asha"
    # 300 + 30 tax + 15 service charge
    And Asha sees that Asha owes "345.00"
    When Asha unclaims "Pizza"
    Then Asha sees "Pizza" claimed by nobody
    And Asha sees that Asha owes "0.00"

  Scenario: Two friends share an item
    When Asha joins the bill
    And Ravi joins the bill
    And Asha claims "Pizza"
    And Ravi claims "Pizza"
    And Asha refreshes the page
    Then Asha sees "Pizza" claimed by "Asha, Ravi"
    And Asha sees that Asha owes "172.50"
    And Asha sees that Ravi owes "172.50"

  Scenario: Say when you are done
    When Asha joins the bill
    Then Asha sees that Asha is Pending
    When Asha marks themselves as Done
    Then Asha sees that Asha is Done
    When Ravi opens the bill
    Then Ravi sees that Asha is Done
    When Asha marks themselves as Pending
    Then Asha sees that Asha is Pending
