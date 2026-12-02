import unittest
import reference
import oracles
from cases import TASKS, make_case
from evaluate import evaluate


class MixedTests(unittest.TestCase):
    def test_references_against_independent_oracles(self):
        for task in TASKS:
            for seed in range(260):
                with self.subTest(task=task, seed=seed):
                    args = make_case(task, seed)
                    self.assertEqual(getattr(reference, task)(*args), getattr(oracles, task)(*args))

    def test_time_dimension_is_needed_for_route(self):
        # Cheap arrival at vertex 1 is too late; keep the more expensive fast state.
        edges = [(0,1,8,1), (0,1,1,5), (1,2,2,1)]
        self.assertEqual(reference.budget_route(3, edges, 0, 2, 4), 6)

    def test_exact_cooldown_boundary_and_empty_schedule(self):
        self.assertEqual(reference.reservation_profit([(0,2,6),(3,4,7),(0,4,10)],2,1),13)
        self.assertEqual(reference.reservation_profit([(0,1,-1)],2,0),0)

    def test_rejected_retry_stays_rejected_after_window(self):
        self.assertEqual(reference.admit_events([(0,"a","x",3),(1,"a","y",2),(8,"a","y",2),
                                                (8,"b","y",2)], 5, {"a":3,"b":3}),
                         [True,False,False,True])

    def test_removing_parallel_edge_and_rollback(self):
        ops = [("add",0,1),("add",0,1),("remove",0,1),("query",0,1),
               ("remove",0,1),("query",0,1),("add",1,2),("query",0,2),("query",2,2)]
        self.assertEqual(reference.dynamic_connections(3, ops), [True,False,False,True])

    def test_starter_exposes_each_task(self):
        result = evaluate("starter","all",1000,3)
        self.assertFalse(result["passed"])
        self.assertEqual(len(result["results"]),4)
        self.assertTrue(all(item["passed"] == 0 for item in result["results"]))


if __name__ == "__main__":
    unittest.main(verbosity=2)
