import numpy as np
from functools import reduce
I=np.eye(5); m=np.arange(-2,3); Jp=np.diag(np.sqrt(6-m[:-1]*(m[:-1]+1)),-1); Jm=Jp.T
Jz=np.diag(m); Jx=(Jp+Jm)/2; Jy=(Jp-Jm)/(2j)
def total(A): return sum(reduce(np.kron,[A if i==k else I for i in range(3)]) for k in range(3))
C=sum(total(A)@total(A) for A in [Jx,Jy,Jz]).real
v,U=np.linalg.eigh(C); bands=np.array([0,2,6,12,20,30,42]); ranks=[int(np.sum(np.isclose(v,b))) for b in bands]
P=U[:,np.isclose(v,6)|np.isclose(v,30)]; P=P@P.T
K=(C-6*np.eye(125))@(C-30*np.eye(125)); T=np.eye(125)-K@K/99144
print("ranks",ranks,"rank P",np.trace(P),"P residual",np.linalg.norm(P@P-P,2),"TP residual",np.linalg.norm(T@P-P,2),"contraction",np.linalg.norm(T-P,2))
for n in [1,20,100,220]: print("n",n,"error",np.linalg.norm(np.linalg.matrix_power(T,n)-P,2),"theory",(15/17)**n)
rng=np.random.default_rng(47); psi=rng.normal(size=125)+1j*rng.normal(size=125); psi/=np.linalg.norm(psi); psi7=np.pad(psi,(0,3)); probs=[]
for b in bands:
 W=U[:,np.isclose(v,b)]; B=W@W.T; probs.append(float(np.linalg.norm(np.pad(B@psi,(0,3)))**2))
print("7-qubit statevector probabilities",probs,"sum",sum(probs),"protected",probs[2]+probs[5],"direct",np.linalg.norm(P@psi)**2)
assert ranks==[1,9,25,28,27,22,13] and abs(sum(probs)-1)<1e-12 and abs(np.linalg.norm(T-P,2)-15/17)<1e-12
