import React from 'react';

type Mood = 'welcome' | 'walking' | 'coding' | 'laughing';
export function CartoonRajat({mood}: {mood:Mood}) {
 return <div className={`cartoon-stage cartoon-${mood}`} aria-label={`Cartoon Rajat ${mood}`} role="img">
  <div className="cartoon-glow"/><div className="cartoon-track"/><div className="cartoon-shadow"/>
  <div className="cartoon-traveler"><svg className="cartoon-svg" viewBox="0 0 300 390" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
   <defs><linearGradient id="jacket" x2="1" y2="1"><stop stopColor="#28646d"/><stop offset="1" stopColor="#123440"/></linearGradient></defs>
   <g className="leg leg-left"><path d="M120 277 L115 329 L107 353 L143 353 L149 323 L150 284Z" fill="#213440" stroke="#0b2430" strokeWidth="5" strokeLinejoin="round"/><path d="M103 351 Q119 344 143 352 L147 366 L100 366 Q94 360 103 351" fill="#f6eee0" stroke="#0b2430" strokeWidth="4"/></g>
   <g className="leg leg-right"><path d="M152 281 L169 328 L170 352 L203 352 L196 321 L190 274Z" fill="#213440" stroke="#0b2430" strokeWidth="5" strokeLinejoin="round"/><path d="M165 351 Q184 344 203 351 L207 367 L162 367 Q157 359 165 351" fill="#f6eee0" stroke="#0b2430" strokeWidth="4"/></g>
   <g className="arm arm-left"><path d="M113 164 Q86 169 75 201 L59 245 Q56 256 68 259 L80 260 Q91 232 103 210 L122 194Z" fill="url(#jacket)" stroke="#0b2531" strokeWidth="5"/><ellipse cx="69" cy="255" rx="13" ry="16" fill="#bc8064" stroke="#0b2531" strokeWidth="4"/></g>
   <path d="M116 169 Q145 153 184 170 L204 259 Q192 285 148 285 Q103 281 96 258 Z" fill="url(#jacket)" stroke="#0b2531" strokeWidth="6" strokeLinejoin="round"/>
   <path d="M135 169 L150 191 L166 169 M150 191 L151 279" fill="none" stroke="#86c9bb" strokeWidth="4" strokeLinecap="round"/><path d="M119 221 L136 225 L133 244 L118 241 M167 224 L184 220 L185 241 L169 244" fill="none" stroke="#0c2b37" strokeWidth="3"/>
   <g className="arm arm-right"><path d="M185 167 Q213 166 225 198 L235 245 Q239 254 226 259 L215 258 Q206 234 193 211 L178 193Z" fill="url(#jacket)" stroke="#0b2531" strokeWidth="5"/><ellipse cx="226" cy="253" rx="13" ry="16" fill="#bc8064" stroke="#0b2531" strokeWidth="4"/></g>
   <path d="M133 157 L135 180 Q148 193 164 178 L164 156" fill="#ae7158" stroke="#0b2531" strokeWidth="4"/>
   <ellipse cx="149" cy="113" rx="59" ry="65" fill="#c68a68" stroke="#0b2531" strokeWidth="5"/>
   <path d="M90 111 Q78 67 108 47 Q111 31 129 40 Q143 27 160 38 Q178 26 192 43 Q214 50 210 83 L203 112 Q192 99 189 77 Q166 81 149 65 Q125 87 99 83Z" fill="#17232e" stroke="#0b2531" strokeWidth="4" strokeLinejoin="round"/>
   <path d="M93 70 Q80 53 94 45 M113 45 Q109 29 127 31 M143 43 Q143 28 158 29 M177 44 Q183 30 194 45" fill="none" stroke="#344754" strokeWidth="8" strokeLinecap="round"/>
   <path d="M118 111 Q128 105 139 110 M162 110 Q174 104 184 111" stroke="#192830" strokeWidth="4" fill="none" strokeLinecap="round"/><ellipse cx="129" cy="122" rx="4" ry="5" fill="#1b2930"/><ellipse cx="172" cy="122" rx="4" ry="5" fill="#1b2930"/>
   <path d="M151 121 Q146 135 153 140" fill="none" stroke="#a26550" strokeWidth="3" strokeLinecap="round"/><path d="M128 148 Q149 162 174 147 Q166 175 149 177 Q132 173 128 148Z" fill="#593b38"/><path className="cartoon-mouth" d="M138 152 Q150 160 163 152" fill="none" stroke="#f5dbca" strokeWidth="3" strokeLinecap="round"/>
   <path d="M118 155 Q121 181 149 183 Q175 182 184 155" fill="none" stroke="#523934" strokeWidth="4" strokeLinecap="round" opacity=".65"/>
   <ellipse cx="90" cy="124" rx="8" ry="14" fill="#c68a68" stroke="#0b2531" strokeWidth="3"/><ellipse cx="209" cy="124" rx="8" ry="14" fill="#c68a68" stroke="#0b2531" strokeWidth="3"/>
   <g className="cartoon-laptop"><rect x="83" y="205" width="132" height="78" rx="8" fill="#102b37" stroke="#93d4c8" strokeWidth="5"/><path d="M92 287 H206" stroke="#93d4c8" strokeWidth="7" strokeLinecap="round"/><text x="112" y="254" fill="#a8ecdc" fontSize="30" fontFamily="monospace">&lt;/&gt;</text></g>
  </svg></div>
  <div className="cartoon-speech" aria-hidden="true">{mood==='coding'?'building...':mood==='laughing'?'ha ha!':mood==='walking'?'let’s explore':'hello!'}</div>
 </div>
}
