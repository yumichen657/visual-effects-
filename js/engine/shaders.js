// ==================== 著色器（在顯示卡上執行） ====================
const NOISE = `
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;`;
const VS_FULL = `#version 300 es
in vec2 q;out vec2 uv;void main(){uv=q*.5+.5;gl_Position=vec4(q,0,1);}`;
const VS_FX = `#version 300 es
in vec2 q;out vec2 p;uniform vec4 box,cam;uniform vec2 rot,view;
void main(){p=q;vec2 v=q*box.zw;v=vec2(v.x*rot.x-v.y*rot.y,v.x*rot.y+v.y*rot.x)+box.xy;
v=(v-cam.xy)*cam.z/view*2.;gl_Position=vec4(v.x,-v.y,0,1);}`;

// 每種特效都是一張方形，圖案由公式即時算出來（k＝6 斬光　12 地火　13 帶火的刀　14 煙　15 水）
const FS_FX = HEAD + `
in vec2 p;out vec4 o;uniform int k;uniform float t,T,sd,al;uniform vec3 A,C,D;uniform vec4 ax;uniform sampler2D M;uniform vec2 res;uniform float bm;` + NOISE + `
vec3 heat(float h){vec3 c=mix(D*.45,A,smoothstep(.08,.42,h));c=mix(c,mix(A,C,.62)*1.2,smoothstep(.42,.74,h));return mix(c,C*1.35,smoothstep(.74,1.,h));} // 溫度：暗紅、橘、黃、白
void main(){
 float r=length(p),an=atan(p.y,p.x),v=0.;vec2 dir=p/max(r,1e-4);vec3 col=vec3(0);
 if(k==6){ // 斬線
  float l=pow(max(0.,1.-p.x*p.x),1.5);v=smoothstep(1.,.1,abs(p.y)/(l*ax.x+.0001));
  col=C*v*1.8+A*exp(-abs(p.y)*5./max(ax.x,.05))*l*.9;
 }else if(k==12){ // 地上的火：從左燒到右，往上竄，再慢慢熄
  float y=(1.-p.y)*.5,x=p.x*ax.x,tl=t*ax.y-(p.x*.5+.5)*ax.z;
  if(tl>0.){float gust=fbm(vec2(x*2.3+sd,T*1.3))*.75+pow(n(vec2(x*5.5+sd,T*2.4)),2.)*.5,H=smoothstep(0.,.09,tl)*(1.-smoothstep(.22*ax.y,.92*ax.y,tl+.3*n(vec2(x*2.6,sd))))*(.12+1.15*gust)*(1.-pow(abs(p.x),5.));
   vec2 u=vec2(x*2.1,y*2.4);float wp=fbm(u*1.5+vec2(sd,-T*2.2));float q=fbm(u*vec2(2.7,.95)+vec2(wp*1.3,-T*3.9+wp*.6));
   float d=q*1.5-y/max(H,.02)*.98+.1-(1.-H)*.25;float fl=smoothstep(0.,.34,d);col=heat(clamp(d*1.02*(1.12-y*.8),0.,1.))*fl;}
 }else if(k==13){ // 帶火的刀：刃口一瞬間極亮，後面拖著會往上飄散的火
  float tl=t*ax.w,dr=sign(ax.y-ax.x),sp=abs(ax.y-ax.x);vec2 v=p;v.y+=tl*tl*1.1;v+=(vec2(fbm(p*3.+vec2(sd,T*1.4)),fbm(p*3.+vec2(T*1.4,sd)))-.47)*tl*.75;
  float rr=length(v),aa=atan(v.y,v.x),s=mod(dr*(aa-ax.x)+6.28318*2.,6.28318)/sp,hd=min(1.02,tl/.045);
  if(s<hd){float th=ax.z*pow(s,.5)*pow(max(0.,1.-pow(s,7.)),.6)*(1.+tl*.7)+.002,q=(.965-rr)/th;
   float st=n(vec2(s*5.-tl*2.+sd,rr*46.)),fb=fbm(vec2(s*7.-tl*3.5+sd,rr*7.-tl*2.));
   float d=fb*1.05+st*.42+.62*(1.-q)-.62-tl*(1.5/ax.w)-(1.-s)*.42;d*=smoothstep(-.04,.05,q)*smoothstep(1.35,.8,q);
   col=heat(clamp(d*1.5,0.,1.))*smoothstep(0.,.22,d);}
  float a1=mod(dr*(an-ax.x)+6.28318*2.,6.28318)/sp;if(a1<hd)col+=(C*1.5+.4)*exp(-pow((r-.965)*95.,2.))*pow(a1,2.)*(1.-smoothstep(.05,.13,tl));
 }else if(k==15){ // 被砸起來的水：一瞬間衝高，散成水珠再掉下來
  float y=(1.-p.y)*.5,x=p.x,s=pow(t,.6),b=4.*s*(1.-s),X=x*ax.x;
  float pr=ax.z>.5?exp(-pow((abs(x)-.46)*3.8,2.))+.28*exp(-x*x*30.):exp(-pow(x/(.26+.42*y),2.));
  float j=n(vec2(X*6.+sd,1.))*.6+n(vec2(X*17.+sd,3.))*.5,H=b*pr*(.4+.75*j)+.001,lx=X*(1.-y*.5);
  float q=fbm(vec2(lx*9.+sd,y*2.4-s*3.4))*.72+n(vec2(lx*30.+sd,y*8.-s*12.))*.5,d=q*1.3-y/H*.85+.1-t*.45,fl=smoothstep(.04,.5,d);
  float dp=smoothstep(.83,.93,n(vec2(lx*44.+sd,y*40.-s*26.)))*smoothstep(H*1.5,H*.9,y)*b*pr;
  col=(mix(vec3(.05,.1,.14),vec3(.58,.69,.75),fl*fl*(.25+.8*q))*fl*.8+vec3(.5,.64,.72)*dp*.7)*(1.-pow(abs(x),8.))+A*fl*.4*exp(-y*5.)*(1.-t);
 }else if(k==14){ // 煙：很淡，被火光照到才看得見
  vec2 u=vec2(p.x*ax.x*1.3,p.y*1.4+T*.42);float q=fbm(u*1.6+fbm(u*2.2+sd)*1.2);v=smoothstep(.42,.85,q)*(1.-smoothstep(.45,1.,length(p*vec2(.95,1.))))*smoothstep(0.,.25,t)*(1.-smoothstep(.45,1.,t));
  col=mix(vec3(.3,.33,.38),A,.28*(1.-t))*v*.42;
 }
 if(bm>.5)col*=1.-texture(M,gl_FragCoord.xy/res).r;o=vec4(col*al,1);}`;

const FS_COPY = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D a;void main(){o=vec4(texture(a,uv).rgb,1);}`;
const FS_BLUR = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D a;uniform vec2 d;uniform float g;
void main(){vec3 c=texture(a,uv+d).rgb+texture(a,uv-d).rgb+texture(a,uv+vec2(d.x,-d.y)).rgb+texture(a,uv+vec2(-d.x,d.y)).rgb;o=vec4(c*.25*g,1);}`;
// 最後合成：場景 + 特效 + 光暈，再加扭曲、倒影、色散
const FS_OUT = HEAD + `
in vec2 uv;out vec4 o;uniform sampler2D B,F,G;uniform vec4 sh[4];uniform sampler2D M;uniform vec4 li;uniform float cel,asp,gv,mono,dim,flash,ca,T,bloom;uniform vec3 A,C,ik;uniform vec4 cl;uniform vec2 sp;` + NOISE + `
vec3 sc(vec2 u){vec3 b=texture(B,u).rgb;float l=dot(b,vec3(.3,.6,.1));vec2 lv=(u-li.xy)*vec2(asp,1.);float ld=dot(lv,lv);vec2 nr=texture(M,u).rg;float near=max(nr.r,nr.g);b*=mix(vec3(1.),vec3(.46,.5,.58)+mix(mix(A,C,.5),vec3(1.),.34*near)*min(li.z,1.5)*(exp(-ld*5.)*mix(.16,1.05,near)+exp(-ld*1.6)*mix(.05,.3,near)),li.w);l=dot(b,vec3(.3,.6,.1));b=mix(b,vec3(l*l*1.5)+A*l*.12,mono)*(1.-dim);return b+texture(F,u).rgb+texture(G,u).rgb*bloom;}
void main(){
 // 裂空：把畫面沿著一條線切開、上下錯位
 vec2 P0=(uv-cl.xy)*vec2(asp,1.),dr=vec2(cos(cl.z),sin(cl.z));float sd=dot(P0,vec2(-dr.y,dr.x)),lg=dot(P0,dr);
 vec2 d=uv-dr*sign(sd)*sp.x/vec2(asp,1.);for(int i=0;i<4;i++){vec2 v=(uv-sh[i].xy)*vec2(asp,1);float l=length(v)+1e-4;d-=v/l/vec2(asp,1)*sh[i].w*exp(-pow((l-sh[i].z)*13.,2.));}
 vec2 f=(uv-.5);vec2 co=f*dot(f,f)*ca;vec3 c;
 if(d.y<gv){float z=gv-d.y;float w=(n(vec2(d.x*asp*9.,d.y*90./(z*3.+.25)+T*1.3))-.5);
  vec2 u=vec2(d.x+w*.05*(.15+z*3.),gv+z*1.12+w*.02);c=texture(B,d).rgb*(1.-dim*.8)+sc(u)*max(0.,.62-z*1.5)*vec3(.8,.95,1.);
  c+=vec3(.6,.85,1.)*smoothstep(.0035,0.,z)*.25;
 }else{c=sc(d);if(ca>.01){c.r=sc(d+co).r;c.b=sc(d-co).b;}}
 c*=1.-smoothstep(sp.x*.34+.001,sp.x*.2,abs(sd))*step(.001,sp.x);
 float m=max(c.r,max(c.g,c.b))+1e-4,kn=mix(.7,.985,cel),k=m<kn?m:kn+(1.-kn)*(1.-exp(-(m-kn)*1.5));c*=k/m;c=mix(c,vec3(k),smoothstep(3.,11.,m)*.7);
 if(ik.x>.001){ // 爆墨：白紙上往外噴的黑墨
  float r=length(P0)/(1.+.16*ik.z);vec2 q=P0/max(length(P0),1e-4);float ry=n(q*13.+3.1)*.62+n(q*41.+9.)*.38,w=n(vec2(ry*30.,r*5.-ik.z))*.07;
  float k=smoothstep(-.012,.012,ry+w-(.80-r*.31)),rs=.085+.30*pow(n(q*9.+1.7),2.2)+.16*pow(n(q*29.+5.),3.);
  k=max(k,smoothstep(.006,-.006,r-rs));float th=.72+.2*smoothstep(.22,.6,r);k=max(k,smoothstep(th,th+.012,n(P0*21.+4.)));
  vec3 pc=mix(vec3(.965),A*.55+C*.45,exp(-r*4.)*.8),ic=mix(pc,vec3(.018,.022,.032),k)+A*exp(-r*r*70.)*.7;
  c=mix(c,ic,ik.x*smoothstep(ik.y-.12,ik.y+.02,n(P0*7.+2.)*.6+ry*.4));}
 if(sp.y>.001){float on=step(lg,mix(-1.8,1.8,cl.w))*sp.y,a=abs(sd);float st=pow(n(vec2(lg*8.+3.,1.5)),4.)*exp(-a*7.)+pow(n(vec2(lg*21.,4.)),5.)*exp(-a*13.);
  c+=(A*(exp(-a*75.)*.9+st*1.1*(1.-ik.x))+C*smoothstep(.0055,.0015,a)*1.3)*on;}
 c+=C*flash;c*=1.-dot(f,f)*.75;c+=(h(uv*917.+fract(T))-.5)*.022;o=vec4(c,1);}`;
