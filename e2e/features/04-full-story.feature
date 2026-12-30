Feature: A dinner from start to finish

  Scenario: Three friends split a dinner
    Given Priya uploads a bill from "Spice Garden" with tax "90.00" and service charge "45.00":
      | name  | price  | quantity |
      | Pizza | 600.00 | 1        |
      | Cola  | 100.00 | 2        |
      | Cake  | 200.00 | 1        |
    When Asha joins the bill
    And Ravi joins the bill
    And Meera joins the bill
    And Asha claims "Pizza"
    And Ravi claims "Pizza"
    And Asha claims portion "1 of 2" of "Cola"
    And Ravi claims portion "2 of 2" of "Cola"
    And Meera claims "Cake"
    And Asha marks themselves as Done
    And Ravi marks themselves as Done
    And Meera marks themselves as Done
    And Priya opens the bill
    Then Priya sees that Asha is Done
    And Priya sees that Ravi is Done
    And Priya sees that Meera is Done
    And Priya sees that Asha owes "402.50"
    And Priya sees that Ravi owes "402.50"
    And Priya sees that Meera owes "230.00"
    And Priya sees the shares add up to "1035.00"
    And Priya sees the bill total "1035.00"
