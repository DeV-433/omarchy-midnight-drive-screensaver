#version 440
layout(location=0) in vec2 qt_TexCoord0;
layout(location=0) out vec4 fragColor;
layout(std140,binding=0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    vec4 dusk;
    vec4 violet;
    vec4 rose;
    vec4 ice;
    vec4 gold;
    float aspect;
    float pixel;
    float elapsed;
};

float hash(vec2 p) {
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
}
float ridge(float x) {
    float i=floor(x);
    return mix(hash(vec2(i,2)),hash(vec2(i+1.,2)),fract(x));
}
float glow(float d) { return 1./(1.+d*d); }
float edge(float x) { return smoothstep(-pixel*.65,pixel*.65,x); }
float bend(float y,float t) {
    return .043*sin(t)*(1.-smoothstep(0.,.39,y));
}

void main() {
    vec2 p=(qt_TexCoord0-vec2(.5,.612))*vec2(aspect,-1.);
    float phase=elapsed*.205;
    float drift=.043*sin(phase);
    float x=p.x-drift;
    float y=p.y;
    vec3 ink=mix(dusk.rgb*.14,violet.rgb*.09,.55);
    vec3 purple=violet.rgb*vec3(.54,.26,1.02);
    vec3 pink=rose.rgb*vec3(1.24,.15,.62);
    vec3 aqua=ice.rgb*vec3(.18,.83,1.18);
    vec3 sun=gold.rgb*vec3(1.52,1.14,.50);
    vec3 c;
    if (y>=0.) {
        float h=exp(-6.4*y);
        float radius=length(vec2(x,y-.207));
        c=ink+purple*h+pink*(.37*h+1.12*glow(radius*5.6));
        c+=sun*.32*glow(radius*8.);
        // High, wispy violet haze and two scales of starlight.
        if(y>.17 && radius>.17) {
            float night=smoothstep(.17,.46,y)*smoothstep(.17,.39,radius);
            float band=y-.45-.18*x+.047*ridge(x*6.)+.017*ridge(x*28.);
            float mist=glow(band*19.)*(.19+.51*ridge(11.*x+band*21.)+.3*ridge(band*91.+x*24.));
            c+=night*(purple*(.12+.36*mist)-pink*.047);
            vec2 cell=vec2(x,y)*40.;
            float seed=hash(floor(cell));
            vec2 s=fract(cell)-.22-.56*fract(seed*vec2(31.2,47.3));
            if(seed>.72) {
                float sparkle=.72+.28*sin(elapsed*(1.2+fract(seed*67.))+seed*300.);
                float star=1./(1.+dot(s,s)*750.);
                if(seed>.978) {
                    star+=.29*glow(length(s)*8.)+.68*(glow(s.x*92.)*glow(s.y*12.)+
                          glow(s.y*92.)*glow(s.x*12.));
                }
                c+=mix(ice.rgb,gold.rgb,fract(seed*33.))*night*sparkle*star*smoothstep(.72,.95,seed);
            }
            vec2 dust=cell*3.3;
            float grain=hash(floor(dust));
            vec2 offset=fract(dust)-.22-.56*fract(grain*vec2(87.,23.));
            c+=ice.rgb*night*(.34+.55*mist)*smoothstep(.86,1.,grain)*exp2(-dot(offset,offset)*120.);
        }
        // A brief meteor crosses the sky every twelve seconds.
        float cycle=elapsed/12.+.06;
        float age=fract(cycle)*12.;
        vec2 tail=vec2(x-.55+age*.32,y-.545+age*.12);
        float trail=dot(tail,vec2(.9363,.3511));
        float crossDist=dot(tail,vec2(-.3511,.9363));
        c+=ice.rgb*glow(crossDist/.00085)*smoothstep(-.002,.002,trail)
            *exp(-max(0.,trail)*19.)*smoothstep(0.,.4,age)*(1.-smoothstep(.8,1.65,age));
        // Graduated synthwave cuts and soft atmospheric color.
        if(radius<.176) {
            vec3 amber=mix(pink,sun,.51)*vec3(1.,.84,.54);
            float gap=clamp((.267-y)*3.14,0.,.69);
            float band=abs(fract((y-.009)*33.)-.5);
            float cut=.5-gap*.5-band;
            float mask=mix(edge(cut/33.),1.,smoothstep(.244,.267,y));
            vec3 disk=mix(pink*1.06,amber,smoothstep(.062,.255,y));
            disk=mix(disk,sun*vec3(.91,1.,1.35),smoothstep(.195,.372,y));
            // Slow ribbons of haze slide across the solar surface.
            float u=x*6.+sin(elapsed*.094)*.32;
            float vapour=ridge(y*124.+.36*ridge(u+7.)+.19*ridge(u*3.));
            float veil=smoothstep(.45,.91,vapour);
            disk+=sun*.13*glow(length(vec2(x,y-.304))*12.);
            disk-=vec3(.025,.085,.045)*veil*smoothstep(.12,.23,y);
            c=mix(c,disk,edge(.174-radius)*mask);
        }
        // Three ranges. Trace angular summits, then shade gullies descending
        // from each crest towards the valley, with snow on the highest ridges.
        for(int i=0;i<3;i++) {
            float k=float(i);
            float q=x-drift*k*.6;
            float side=sign(q);
            float v=abs(q);
            float base=.056-.022*k+.19*smoothstep(.09,.76,v);
            if(y>base+.24) continue;
            float seedM=k*23.+side*8.;
            float scale=.275+.066*k;
            float t=v/scale+.31*k+side*.09;
            float n=floor(t);
            float center=.32+.36*hash(vec2(n,seedM));
            float pos=fract(t)-center;
            float peak=1.-abs(pos)/mix(center,1.-center,step(0.,pos));
            float amp=(.11+.10*hash(vec2(n+12.,seedM)))*smoothstep(.06,.49,v);
            float rough=v*17.+seedM;
            float stone=ridge(rough)*.042+ridge(rough*3.7)*.018+ridge(rough*12.)*.007;
            float valley=smoothstep(.0,.14,v);
            float m=base+amp*peak+(stone-.031)*valley-.049*k;
            float below=m-y;
            if(below < -pixel) continue;
            float slope=(pos*scale+.36*below+.38*(stone-.03));
            float rib=v*27.+seedM+below*6.+ridge(y*24.+seedM)*.52;
            float facets=ridge(rib)+.42*ridge(rib*3.4)+.17*ridge(rib*10.);
            float lit=(1.-smoothstep(-.012,.012,slope+.046*(facets-.78)))
                      *smoothstep(.0,.25,peak)*valley;
            float relief=clamp(.9-.65*facets+.28*lit,.0,1.);
            float snow=smoothstep(.265,.382,y+.048*relief-.047*k)*smoothstep(.0,.25,peak)
                     *smoothstep(.5,.85,relief+.23*lit)*exp(-below*13.);
            vec3 rock=ink+purple*(.46-.2*k)+pink*(.25-.1*k)*h;
            rock+=(purple*.45+pink*.19)*relief*(.26+.74*lit)*valley*exp(-below*9.);
            rock+=mix(ice.rgb,pink,.29)*snow*.63;
            rock+=pink*(.08+.19*lit)*exp(-max(below,0.)*175.);
            c=mix(c,rock,edge(below));
        }
        // Distant blocks, stepped towers, and a lower waterfront promenade.
        if(y<.16) {
            float gapCity=smoothstep(.008,.16,abs(x));
            float farID=floor(x*94.);
            float back=.008+smoothstep(.008,.16,abs(farID+.5)/94.)*(.016+.052*hash(vec2(farID,5.)));
            if(y<back+pixel) {
                vec2 pane=vec2(x*376.,y*345.);
                vec2 offset=fract(pane)-.5;
                float light=smoothstep(.72,1.,hash(floor(pane)))/(1.+dot(offset,offset)*29.);
                vec3 distant=ink+purple*.28+pink*.115+ice.rgb*.42*light;
                c=mix(c,distant,edge(back-y)*.88);
            }
            float b=x*61.;
            float id=floor(b);
            float r=hash(vec2(id*13.71,7.));
            float top=.009+(.014+.095*r*r)*smoothstep(.008,.16,abs(id+.5)/61.);
            float dx=abs(fract(b)-.5);
            float roof=top+.007*step(dx,.28)*step(.57,r);
            if(y<roof && dx<.44) {
                c=ink+purple*(.08+.15*r+.19*step(.24,fract(b)));
                c+=mix(aqua,pink,r)*.48*glow((dx-.38)*34.)*smoothstep(.66,.94,r);
                vec2 w=vec2(b*5.,y*260.);
                float light=hash(floor(w));
                if(light>.69) {
                    float pulse=.5+.5*sin(elapsed*(1.45+fract(light*79.)*2.6)+light*735.);
                    float cube=pulse*pulse*pulse;
                    float flare=cube*cube;
                    vec2 d=abs(fract(w)-.5);
                    float spot=1./(1.+dot(d,d)*23.04);
                    vec3 lamp=mix(mix(aqua,sun,fract(light*41.)),ice.rgb,.28);
                    c+=lamp*spot*(.18+.48*pulse+1.6*flare);
                }
            }
            if(r>.81 && gapCity>.45 && y<top+.022) {
                c=mix(c,ink,edge(.00065-dx/64.));
                c+=pink*glow(length(vec2(dx/64.,y-top-.022))*670.);
            }
            float quay=.003+.012*hash(vec2(floor(x*118.),9.))*gapCity;
            c=mix(c,ink+purple*.08,edge(quay-y));
            float lightID=floor(x*43.);
            float tint=hash(vec2(lightID,13.));
            vec2 point=vec2((fract(x*43.)-.5)/43.,y-.0035);
            c+=mix(aqua,sun,tint)*(.42+.84*tint)*glow(length(point)*780.);
            c+=pink*(.13+.35*glow(x*16.))*exp(-68.*y);
        }
    } else {
        float depth=-y;
        float z=.57/max(.002,depth);
        float road=p.x-bend(depth,phase);
        float a=abs(road);
        float u=a/depth;
        float run=z+fract(elapsed*.92);
        // Blend lane edges over a short exposure and a pixel footprint.
        float aa=min(.48,.014+pixel*z/depth);
        float dash=1.-smoothstep(.17-aa,.17+aa,abs(fract(run)-.5));

        // Reflections break into horizontal ripples outside the causeway.
        float row=floor(depth*650.);
        float wave=x*18.+hash(vec2(row,8.))*50.+sin(elapsed*.85+row);
        float ripple=mix(hash(vec2(row,floor(wave))),hash(vec2(row,floor(wave)+1.)),
                         smoothstep(0.,1.,fract(wave)));
        c=ink+purple*.13+pink*(.18+.52*ripple)*glow((x+.12*(ripple-.5))*6.);
        c+=mix(pink,aqua,ripple)*.29*pow(ripple,5.)*exp(-8.*depth);
        // Break each tower and shore lamp into rippled columns on the water.
        if(depth<.16 && u>1.25) {
            float rx=x+(ripple-.5)*(.009+depth*.44);
            float r=hash(vec2(floor(rx*61.)*13.71,7.));
            float tint=hash(vec2(floor(rx*43.),13.));
            float glint=glow((fract(rx*43.)-.5)*6.);
            float reflection=(.15+.95*ripple*ripple)*exp(-depth*19.)*(1.-smoothstep(.1,.16,depth));
            c+=reflection*(mix(aqua,sun,tint)*glint*(.18+.46*tint)+mix(aqua,pink,r)*r*r*.46);
        }
        if(u<2.5) {
            // Wet pavement, with soft bands of reflected light and tire tracks.
            vec3 lamp=mix(pink,ice.rgb,.20);
            float streak=mix(.5,hash(vec2(floor(u*145.),5.)),smoothstep(.1,.32,depth));
            float sheen=.72+.34*streak+.22*ripple;
            float wet=glow(u*3.3)+.27*glow((u-.81)*6.);
            vec3 asphalt=ink*.63+purple*.066+lamp*wet*sheen*(.32*exp(-5.*depth)+.04);
            asphalt+=purple*.12*glow((u-.48)*8.);
            asphalt+=lamp*.15*sheen*glow((u-1.24)*7.);
            float fade=smoothstep(.018,.065,depth);
            asphalt+=ice.rgb*.69*dash*edge(.017*depth-abs(a-.405*depth))*fade;
            asphalt+=gold.rgb*.52*edge(.012*depth-abs(a-1.18*depth));
            c=mix(c,asphalt,edge(1.34*depth-a));

            // Raised bridge parapets. Project each reflector from the same
            // ground plane as the markings so they pass at the same speed.
            float outer=1.83*depth;
            float inner=1.34*depth;
            float wall=edge(a-inner)*edge(outer-a);
            float strip=glow((u-1.68)*46.);
            float beam=glow((u-1.68)*8.);
            vec3 concrete=ink*.6+purple*(.045+.13*beam);
            concrete+=lamp*(.36*strip+.10*beam);
            c=mix(c,concrete,wall);
            c+=lamp*(.18*beam+.16*glow((u-1.82)*44.));

            // Round light sources in screen space. Bloom crosses the rail
            // without being clipped by its outline or a repeating cell.
            float travel=fract(elapsed*.92);
            float indexZ=.57*1.34/max(a,.002)+travel-.5;
            float first=floor(indexZ)+.5-travel;
            for(int i=0;i<2;i++) {
                float distanceZ=max(.25,first+float(i));
                float ground=.57/distanceZ;
                float height=ground*(1.34/1.58);
                vec2 delta=vec2(abs(p.x-bend(height,phase))-ground*1.34,depth-height);
                float size=.001+ground*.021;
                float d2=dot(delta,delta)/(size*size);
                float core=exp2(-d2*1.65);
                float halo=exp2(-d2*.105);
                float bloom=exp2(-d2*.016);
                float weight=1.-smoothstep(.36,1.,abs(fract(indexZ)-float(i)));
                float visible=smoothstep(.025,.122,ground)*weight
                    *smoothstep(.57,1.22,u)*(1.-smoothstep(1.87,2.48,u));
                c+=visible*(ice.rgb*(1.24*core+.43*halo)+lamp*.22*bloom);
                vec2 reflected=vec2(delta.x*.72,depth-ground*1.03)/size;
                c+=lamp*.15*sheen*visible*exp2(-dot(reflected,reflected)*.06);
            }
        }
        c+=pink*(.10+.52*glow(x*18.))*exp(-depth*85.);
    }
    c*=1.-.36*dot(qt_TexCoord0-.5,qt_TexCoord0-.5);
    c+=(hash(gl_FragCoord.xy)-.5)*.018;
    fragColor=vec4(c,1.)*qt_Opacity;
}
