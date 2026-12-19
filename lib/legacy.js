// v1 and v2 links encode Quick ratings by position in this exact list.
// Keep these transformations isolated from the scale for new tests.
export const legacyQuick = [
  41,32,13,24,45,46,37,48,39,
  76,67,108,59,111,82,63,64,55,
  34,25,26,177,158,49,151,42,43,
  118,129,131,92,113,134,85,60,117
]

// One slope and offset per column. The same transformation applies to every type.
const curves={
  total:[4.33197633,-0.52099268],
  strength:[4.03497433,-1.64449731],
  friction:[3.34079993,0.58973093]
}

// Standard normal CDF using the convergent power series for |z| < 7 here.
function normal(z) {
  let term=z, sum=z
  for(let k=3;k<=201;k+=2){
    term*=z*z/k
    sum+=term
    if(Math.abs(term)<=Number.EPSILON*Math.abs(sum)) break
  }
  return Math.min(1,Math.max(0,0.5+sum*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)))
}
export function legacyIndex(sum,count,column){
  const [slope,offset]=curves[column]
  return 100*normal(slope*(sum/(count*1e12))+offset)
}
