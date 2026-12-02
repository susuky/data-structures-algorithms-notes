import unittest
import types
import numpy as np
from evaluate import evaluate
import reference
from checks import backward_contract
from train import train_mlp,problem,measured_metrics


class AutogradTests(unittest.TestCase):
    def test_gradients_on_multiple_seeds(self):
        for seed in [17,73,509]:
            report=evaluate('reference',seed)
            self.assertTrue(report['passed'],report)

    def test_starter_cannot_pass(self):
        report=evaluate('starter',17)
        self.assertTrue(all(not c['passed'] for c in report['checks']))

    def test_mlp_really_learns(self):
        for seed in [17,73]:
            history=train_mlp(reference,seed,180)
            self.assertLess(history[-1]['validation_loss'],history[0]['validation_loss']*.75)
            self.assertGreaterEqual(history[-1]['validation_accuracy'],.80)

    def test_deep_graph_and_constant_parent(self):
        x=reference.Tensor(2.,True);result=x
        for _ in range(1500):result=result+1
        result.backward();self.assertEqual(float(x.grad),1.)
        c=reference.Tensor(2.);y=reference.Tensor(3.,True);(c*y).backward()
        self.assertEqual(float(c.grad),0.);self.assertEqual(float(y.grad),2.)

    def test_negative_axis_transpose_with_nonuniform_vjp(self):
        x=reference.Tensor(np.arange(24.).reshape(2,3,4),True)
        incoming=np.arange(24.).reshape(4,2,3)/7
        x.transpose((-1,0,1)).backward(incoming)
        np.testing.assert_allclose(x.grad,incoming.transpose(1,2,0))

    def test_learner_checks_reject_recursive_backward(self):
        class RecursiveTensor(reference.Tensor):
            def backward(self,gradient=None):
                def visit(node):
                    for parent in node.parents:visit(parent)
                visit(self)
                return super().backward(gradient)
        with self.assertRaises(RecursionError):
            backward_contract(types.SimpleNamespace(Tensor=RecursiveTensor),17)

    def test_wrong_linear_task_scores_fail_fixed_heldout_oracle(self):
        _,_,valid,labels,_=problem(17)
        linear_score=valid.sum(axis=1)
        wrong_logits=np.stack([-linear_score,linear_score],axis=1)
        self.assertEqual(measured_metrics(wrong_logits,(linear_score>0).astype(np.int64))['accuracy'],1.)
        self.assertLess(measured_metrics(wrong_logits,labels)['accuracy'],.80)

    def test_learner_self_report_is_ignored_and_wrong_objective_rejected(self):
        def fake_history(*args):raise AssertionError('Learner self-report was called')
        ops=types.SimpleNamespace(Tensor=reference.Tensor,cross_entropy=reference.cross_entropy,train_mlp=fake_history)
        history=train_mlp(ops,17,180)
        self.assertGreaterEqual(history[-1]['validation_accuracy'],.80)
        ops.cross_entropy=lambda logits,labels:reference.cross_entropy(logits,1-labels)
        with self.assertRaises(AssertionError):train_mlp(ops,17,1)


if __name__=='__main__':unittest.main(verbosity=2)
