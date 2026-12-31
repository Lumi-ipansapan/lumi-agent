import unittest,sys,pathlib,json,copy
R=pathlib.Path(__file__).resolve().parents[1]; sys.path.insert(0,str(R/'arena'))
import arena as A
Q=A.load('questions.json'); C=dict(A.load('config.json'),open=True)
def body(n=6,p='90% 거의 그렇다 / Very likely'): return '\n\n'.join(f"### Q{q['q']}. {q['ko']} / {q['en']}\n\n{p if q['q']<=n else '_No response_'}" for q in Q)+'\n\n### 확인 / Confirm\n\n- [X] ok'
def ev(b,t='2027-03-01T00:00:00Z',s=1,u=1): return dict(issue=dict(updated_at=t,body=b,title='[FORECAST] '+C['pack'],user=dict(id=u,login=f'u{u}')),sender=dict(id=s))
OLD='2020-01-01T00:00:00Z'
def bot(m): return dict(user=dict(login=A.BOT),body=m)
class T(unittest.TestCase):
    def test_accept(self):
        ok,m=A.judge(ev(body()),C,Q,OLD); self.assertTrue(ok); e=A.entries([bot(m)],C); self.assertEqual(e[1]['a'],{str(i):90 for i in range(1,7)})
    def test_reject(self):
        for e,c,cr in((ev(body(4)),C,OLD),(ev(body(),t=C['closes']),C,OLD),(ev(body(),s=2),C,OLD),(ev(body()),dict(C,open=False),OLD),(ev(body()),C,'2027-02-20T00:00:00Z'),(ev(body()+'\n\n'+body()),C,OLD),(ev(body(p='99% x')),C,OLD),(ev(None),C,OLD)):
            self.assertFalse(A.judge(e,c,Q,cr)[0])
    def test_no_echo(self):
        _,m=A.judge(ev(body()+'\n\n### Q99. x\n\n@everyone 010-1234-5678'),C,Q,OLD); self.assertNotIn('010',m); self.assertNotIn('@',m)
    def test_forged_and_latest(self):
        a=A.judge(ev(body()),C,Q,OLD)[1]; b=A.judge(ev(body(p='10% 거의 아니다 / Very unlikely'),t='2027-03-02T00:00:00Z'),C,Q,OLD)[1]
        f=dict(user=dict(login='u9'),body=a.replace('"uid":1','"uid":9')); e=A.entries([bot(b),bot(a),f],C); self.assertEqual(list(e),[1]); self.assertEqual(e[1]['a']['1'],10)
    def test_points(self):
        self.assertEqual([A.points(50,1),A.points(90,1),A.points(90,0)],[0,24,-56]); self.assertEqual(A.total({'1':90,'2':90},{'1':{'o':1},'2':{'o':None}}),(24,1))
    def test_board(self):
        t=A.board([bot(A.judge(ev(body(),u=u,s=u),C,Q,OLD)[1]) for u in(1,2)],C,{'1':{'o':1,'url':'https://x'}},{'동전 Coin':{'1':40}}); self.assertIn('참가 2명',t); self.assertIn('동전',t); self.assertEqual(t.count('| 1 |'),5)
    def test_confirm_title(self):
        e=ev(body().replace('[X]','[ ]')); self.assertFalse(A.judge(e,C,Q,OLD)[0]); e=ev(body()); e['issue']['title']='[FORECAST] x'; self.assertFalse(A.judge(e,C,Q,OLD)[0])
    def test_house(self):
        import hashlib; self.assertFalse(A.house_ok(C,b'x')); self.assertTrue(A.house_ok(dict(C,house_sha256=hashlib.sha256(b'x').hexdigest()),b'x'))
    def test_form_fresh(self): self.assertEqual(A.form(Q,C),(R/'arena/forecast.yml').read_text(encoding='utf-8'))
    def test_closed_by_default(self): self.assertFalse(A.load('config.json')['open'])
