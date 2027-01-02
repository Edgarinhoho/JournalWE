// Population and level distribution renderer. The caller supplies existing shared helpers.
/* Embedded subset of Barlow Condensed (bold and bold italic).
Copyright 2017 The Barlow Project Authors (https://github.com/jpt/barlow)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/
const journalWEHeaderFontData={
  normal:'AAEAAAAOAIAAAwBgR0RFRgBNAEUAABVkAAAALkdQT1NEdkx1AAAVlAAAACBHU1VCuPq49AAAFbQAAAAqT1MvMlShiXEAABF8AAAAYGNtYXAC7CP/AAAR3AAAAKJnYXNwAAAAEAAAFVwAAAAIZ2x5ZtlfO/cAAADsAAAPLGhlYWQQvbDUAAAQiAAAADZoaGVhBXwCpQAAEVgAAAAkaG10eD6WA0sAABDAAAAAmGxvY2FJiUXkAAAQOAAAAE5tYXhwADcBCgAAEBgAAAAgbmFtZT0IVA8AABKAAAACunBvc3T/uAAyAAAVPAAAACAAAgALAAAB1QK8ABgAIgAAICcnNCMjIhUHBiMjIjcTNjMzMhcTFxQjIyYzMzInAyYiBwMBRgEQBn8GEAEMdQ0DkwILhwsCkgELeJQEWgUBLwEEAS0LYAUFYAsNAqQLC/1cBAndBQERAwP+7wAAAQAi//gBsQLEACoAABYmNRE0NjMyFhUVFAYjByI1NTQmIyIGFREUFjMyNjU1NDYzFzIWFRUUBiOPbW1aW20HBXUMIBsaICAaGyAHBXUFB25aCGtaAURZampZCwUHBQsaHSQkHf6nHSMjHRsFBwUHBQpaawABACL/RwGxAsQAQAAAAAYjByI1NTQmIyIGFREUFjMyNjU1NDYzFzIWFRUUBgcGFxYVFAcGBiMiJyY3NzYXFjY1NCcnJiY1ETQ2MzIWFRUBsQcFdQwgGxogIBobIAcFdQUHT0UGBCQDCC8fGhUJAQYBDQ4UKQZEUG1aW20B8QcFCxodJCQd/qcdIyMdGwUHBQcFCkxmDgIEKDANDSIcBwMLLgsCAhESICcDDmVMAURZampZCwACACwAAAG2ArwADwAdAAAyJjURNDYzMzIWFREUBiMjNjM3NjY3ETQmIyMiFREzBwcFtVtublu1gQUtGyIBIh0sBQcFAqQFB2pY/shYankBASwkASYmLAX+QAABACwAAAGbArwAKwAAAAYjIyIVFRQzMzIWFRUUBiMjIhUVFDMzMhYVFRQGIyEiJjURNDYzITIWFRUBmwcF0QUFeAUHBwV4BQXRBQcHBf6pBQcHBQFXBQcCSgcFngUHBWEFBwWfBQcFYQUHBwUCpAUHBwVh//8ALAAAAZsDdgAiAAYAAAAHACUBZQC6AAEALAAAAZoCvAAkAAAABiMjIhUVFDMzMhYVFRQGIyMiFREUBiMjIiY1ETQ2MyEyFhUVAZoHBdAFBXcFBwcFdwUHBXUFBwcFAVYFBwJKBwWeBQcFYQUHBf7vBQcHBQKkBQcHBWEAAAEALAAAALkCvAAPAAAyJjURNDYzMzIWFREUBiMjMwcHBXUFBwcFdQcFAqQFBwcF/VwFBwABACkAAAH7ArwALQAAADMzMhYVERQGIyMiJjURNCIHBwYjIicnJiIVERQGIyMiJjURNDYzMzIXFxY3NwFwC3QFBwcFdQUHBAJOBQMDBU4CBAcFdQUHBwVzCgVZAwNWArwHBf1cBQcHBQHBBAOKCAiKAwT+PwUHBwUCpAUHCJ8EBJ8AAQAsAAAB1gK8ACUAAAA2MzMyFhURFAYjIyInAyYGFRMUBiMjIiY1ETQ2MzMyFxMWNjUDAUoHBXQFBwcFhAoDfAEFAQcFdAUHBwWDCgN9AQUBArUHBwX9XAUHCgGDAwED/oAFBwcFAqQFBwr+fQMBAwGAAAACACL/+AG3AsQADQAbAAAWJjURNDYzMhYVERQGIzY2NRE0JiMiBhURFBYzkG5uXFxvb1wcIiIcHCEhHAhsWgFAWmxsWv7AWmx5JyABTCAnJyD+tCAnAAIAKwAAAb0CvQAWACMAAAAWFhUUBiMjIhURFAYjIyImNRE0NjMzEjY1NCYjIyIVFRQzMwE4Vi9kUUsFBwV1BQcHBcoIJycgLAUFLAK9NmE+XXAF/vYFBwcFAqUFB/7MMSssMgWwBQAAAgAsAAABwwK8ACMAMAAAICcDJiMjIhURFAYjIyImNRE0NjMzMhYWFRQGBwYGFxMXFCMjAhUVFDMzMjY1NCYjIwE1A00CAyIFBwV1BQcHBco3Vi8tKAICAVwBC3iHBS0fJycfLQoBFAQF/u8FBwcFAqQFBzVgPjtaGQEDAv7ZBAoCQwWrBTEpKjEAAQAb//gBpALEADgAABYmJjU1NDYzMzIWFRUUFjMyNjU0JicuAjU0NjMyFhUVFAYjIyImNTU0JiMiBhUUFhceAhUUBiOmWDAHBXMFByAYGCAoOjI+LGpXWGsHBXMFBx8ZGB4mOD4/I2xYCC5TNh0FBwcFFh8mJB0eKyokOFI2VWZqVhgFBwcFGx8lIx8eLikuOUUwWGgAAQAYAAABvAK8AB0AAAAWFRUUBiMjIhURFAYjIyImNRE0IyMiJjU1NDYzIQG1BwcFfQUHBXUFBwV4BQcHBQGMArwHBWEFBwX9zgUHBwUCMgUHBWEFBwABACn/+AG2ArwAHQAAFiY1ETQ2MzMyFhURFBYzMjY1ETQ2MzMyFhURFAYjlm0HBXUFByAaGh8HBXUFB21ZCHFeAekFBwcF/gkgKCggAfcFBwcF/hdecQAAAQAWAAAB1AK8ABYAADInAyc0MzMyFxMWMjcTNjMzMgcDBiMjqAKPAQuBDAFFAQQBQwEMfQ0DkAILgQsCpAQJC/5IBAQBuAsN/VwLAAEAGAAAAcMCvAArAAAyJjcTNicDJjU0MzMyFxcWMjc3NjMzMhYHAwYXExYVFCMjIicnJiIHBwYjIxwEAogBAYgBCngKA0MBBAFDAwp3BwQCiAEBiAEKdwoDQwEEAUQDCncIBgFNAwMBTQIECArAAwPACggG/rMDA/6zAgQICr8DA78KAAEAGAABAcMCvAAeAAA2JjURJwMmNTQzMzIXFxYyNzc2MzMyFgcDBxEUBiMjrQcBjAELewsDPgEEAT4DC3sGBgKNAQcFdQEHBQEEBgGXAgMJCu8DA+8KBwf+aQb+/AUHAAIAHv/1AacCxwAPAB0AABYmNRE0NjMyFhYVERQGBiM2NjURNCYjIgYVERQWM4psbFg6WjExWjoZHx8ZGR4eGQtvWwE+W28yXDz+wjxcMnkoIQFOISgoIf6yISgAAQAJAAAA+AK8ABgAABIzMzIWFREUBiMjIiY1ETQjByMiNSc0NzdsB3kFBwcFdQUHBU0CCwMJUgK8BwX9XAUHBwUCIgQJC1YKBCEAAAEAGAAAAaUCxAAyAAA2FjMzMhYVFRQGIyEiJjU1NDc2NzY3NjU0JiMiBhcVFAYjIyImNTU2NjMyFhUUBgcGBwfDAgPRBQcHBf6OBQcFKBBYJTYbFxccAQcFdwUHBG5VVGchJRxEL30EBwVhBQcHBWUJBjUTcTpWOyIlJR0pBQcHBS9SY2pXNF42KVc8AAABABf/+AGUArwARAAAABUUBwYGIyImJyY1NDMzMhUUFxYWMzI2NzY1NCcmJiMiBwYjIicnJjU0Nzc2JiMjIiY1NTQ2MyEyFhUVFAcHBhQzFhYXAZQECF9QU2gEAwx1DAMDGhUUGgQDBQQZEw8PBgIEBTwEA3kCAgO0BQcHBQFYBQcFcAECLD0HAQIkLB9IU1hJGx8MDBcUGh0cGCMlLxsXGQ0EBT0EBQQElQIEBwVgBQcHBWQIB40CBARINgAAAQAOAAAB1gK8ADQAAAAWFRUUBiMjIhUVFAYjIyImNTU0IyMiJjU1NDcTNjMzMhYHAwYzMzI1NTQ2MzMyFhUVFDMzAc8HBwUfBQcFdQUHBfoFBwKFAwp/BgYCeAEFXQUHBXUFBwUfATAHBWcFBwWgBQcHBaAFBwVSCQYBlAoHB/6IBgVoBQcHBWgFAAABAB//+AGgArwAPgAAJBUUBwYGIyImJyc0MzMyFxQXFjMyNjc2NTQnJiYjIgcGIyMiJjURNDYzITIWFRUUBiMjIhUVFBY3NjYzMhYXAaADBGVVUGIKAwx1DAECCSYUGQQDBAQZEyYLAwp2BQcHBQFhBQcHBdsFBAIRLhpATQTyGCEeTVZQTxwMDAYKMhsYGh0VHhcYIwsHBQGVBQcHBWEFBwWoAwIDERJUSwAAAgAf//gBoQLEACoAPgAAJBUUBwYGIyImJyY1AzQ2MzIWFRUUBiMjIiY1NTQmIyIGFRUUFjc2MzIWFwY1NCcmJiMiBgcGFRQXFhYzMjY3AaECA2ZVUGMJBAJpV1FnBwV1BQcaERYcBAIhKkZVBIsEAxgTFBkDAwMDGRQUGQP9IxYmT1dQTxUiAUNSYWJRHgUHBwUWGyQjHGUDAQIcXE08CxsjFxobGCcVGCYaHB4bAAABAA0AAAGNArwAHwAAMiY3EzYjIyIVFRQGIyMiJjU3NDYzITIWFRUUBwMGIyNXBgKjAgZuBQcFWgUHAQcFAWcFBwKlAwp8CAYCLwYFIwUHBwWVBQcHBWYECv3OCgAAAwAe//gBmgLJACcAOwBPAAAAFxYXFhUUBwYGIyImJyY1NDc2NzYnJicmNTQ3NjYzMhYXFhUUBwYHJhUUFxYWMzI2NzY1NCcmJiMiBgcSNTQnJiYjIgYHBhUUFxYWMzI2NwFQBSEQFBAVXD09XBUQEg4lBgYjDxMTFVs7OloWFBMPJKsHBBcRERgEBgcFFxARFwVgBgUXERIYBAUEBBgTExkDAW0DFSYrOi4uNz8+OCkzOComFwMDGCQsMTYnLzUzMCo0MSskF6EXFxcUGBkUFBgaEhMXFxX+nRIeFhYZGhcXGRwUGBwdGQAAAgAS//gBlALEACoAPgAAJAYjIiY1NTQ2MzMyFhUVFBYzMjY1NTQmBwYjIiYnJjU0NzY2MzIWFxYVEwI1NCcmJiMiBgcGFRQXFhYzMjY3AZRpV1JmBwV1BQcZEhYbBAIgKkZVBQMCA2ZVUGMJBAGOAgMZFBQZAwIDBBgTExkEWWFhUh4FBwcFFhskIxxkAwECG1xNGyAWJk9XUE8gF/69AQsiJRkaHB4bGCMXJxcaGxgAAAEAHf+eALQAngAMAAAWJjc3NjMzMgcHBiMjJAcBFgIKZg4DNQMKRWIHBugLDegLAAEAGADrATMBZAAPAAA2JjU1NDYzITIWFRUUBiMhHwcHBQEDBQcHBf796wcFYQUHBwVhBQcAAAEAGADgAjkBWQAPAAA2JjU1NDYzITIWFRUUBiMhHwcHBQIJBQcHBf334AcFYQUHBwVhBQcAAAEAGAB0AZ8B+wArAAAAFhUVFAYjIyIVFRQGIyMiJjU1NCMjIiY1NTQ2MzMyNTU0NjMzMhYVFRQzMwGYBwcFfgUHBVIFBwV9BQcHBX0FBwVSBQcFfgFsBwVSBQcFfQUHBwV9BQcFUgUHBX4FBwcFfgUAAAEAGAEAAZ8BagAPAAASJjU1NDYzITIWFRUUBiMhHwcHBQFvBQcHBf6RAQAHBVIFBwcFUgUH//8AGACqAZ8BzAAmACMAYgAGACMAqgAB/zwCQP/xArwADgAAAiY3NzYzMzIVFAcHBiMjvgYEOwQLXQoDTQYISgJACAZmCAcDBWYHAAABAAAAJgBwAAUAlQAHAAEAAAAAAAAAAAAAAAAABAAEAAAAAAAAADYAcADKAPcBMQE9AXABigHLAgUCMAJkAqkC9AMfA0sDcQOzA+MEEQQ3BH4E3QUjBXkF0QYABnUGzgbmBwEHHAdVB3AHeweWAAAAAQAAAAFoclRTw5BfDzz1AAcD6AAAAADYB/yXAAAAANgIB6n9pv8QA+sELgABAAcAAgAAAAAAAAGUAAAAyAAAAeIACwHQACIB0AAiAdwALAG2ACwBtgAsAaUALADmACwCJAApAgIALAHZACIB0QArAdcALAG8ABsB1AAYAd8AKQHoABYB2wAYAdoAGAHFAB4BHAAJAbYAGAG0ABcB5AAOAbcAHwG4AB8BlwANAbgAHgGzABIA0wAdAUsAGAJRABgBtgAYAbYAGAG2ABgAAP88AAEAAAPo/zgAAAP7/ab/SwPrAAEAAAAAAAAAAAAAAAAAAAAmAAQBrAK8AAMAAAKKAlgAAABLAooCWAAAAV4AMgE0AAAAAAgGAAAAAAAAAAAAAwAAAAAAAAAAAAAAAFRSQlkAoAAgIBQD6P84AAAEMwESAAAAAQAAAAACAgK8AAAAIAADAAAAAgAAAAMAAAAUAAMAAQAAABQABACOAAAAHAAQAAMADAAgAC0AOQA9AEEARgBJAFAAVgBZAMcAySAU//8AAAAgACsAMAA9AEEAQwBJAE0AUgBYAMcAySAU////4QAA/+X/5//BAAD/wP+9/7z/u/89/z7gDQABAAAAGgAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAiAB8AIAADAAUABgAIAAAAAAAHAFoAAwABBAkAAACSAAAAAwABBAkAAQAgAJIAAwABBAkAAgAIALIAAwABBAkABAAqALoAAwABBAkABgAoAOQAAwABBAkADQEgAQwAAwABBAkADgA0AiwAQwBvAHAAeQByAGkAZwBoAHQAIAAyADAAMQA3ACAAVABoAGUAIABCAGEAcgBsAG8AdwAgAFAAcgBvAGoAZQBjAHQAIABBAHUAdABoAG8AcgBzACAAKABoAHQAdABwAHMAOgAvAC8AZwBpAHQAaAB1AGIALgBjAG8AbQAvAGoAcAB0AC8AYgBhAHIAbABvAHcAKQBCAGEAcgBsAG8AdwAgAEMAbwBuAGQAZQBuAHMAZQBkAEIAbwBsAGQAQgBhAHIAbABvAHcAIABDAG8AbgBkAGUAbgBzAGUAZAAgAEIAbwBsAGQAQgBhAHIAbABvAHcAQwBvAG4AZABlAG4AcwBlAGQALQBCAG8AbABkAFQAaABpAHMAIABGAG8AbgB0ACAAUwBvAGYAdAB3AGEAcgBlACAAaQBzACAAbABpAGMAZQBuAHMAZQBkACAAdQBuAGQAZQByACAAdABoAGUAIABTAEkATAAgAE8AcABlAG4AIABGAG8AbgB0ACAATABpAGMAZQBuAHMAZQAsACAAVgBlAHIAcwBpAG8AbgAgADEALgAxAC4AIABUAGgAaQBzACAAbABpAGMAZQBuAHMAZQAgAGkAcwAgAGEAdgBhAGkAbABhAGIAbABlACAAdwBpAHQAaAAgAGEAIABGAEEAUQAgAGEAdAA6ACAAaAB0AHQAcAA6AC8ALwBzAGMAcgBpAHAAdABzAC4AcwBpAGwALgBvAHIAZwAvAE8ARgBMAGgAdAB0AHAAOgAvAC8AcwBjAHIAaQBwAHQAcwAuAHMAaQBsAC4AbwByAGcALwBPAEYATAAAAAMAAAAAAAD/tQAyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAB//8ADwABAAAADAAAAAAAAAACAAUAAgAHAAEACQAJAAEACwAMAAEADgARAAEAFAAUAAEAAAABAAAACgAcAB4AAURGTFQACAAEAAAAAP//AAAAAAAAAAEAAAAKACYAKAACREZMVAAObGF0bgAYAAQAAAAA//8AAAAAAAAAAAAAAAA=',
  italic:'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'
};
let journalWEHeaderFontsReady;
function prepareJournalWEHeaderFonts(){
  if(!journalWEHeaderFontsReady){
    journalWEHeaderFontsReady=typeof FontFace==='undefined'||typeof document==='undefined'?Promise.resolve():Promise.all(
      Object.entries(journalWEHeaderFontData).map(async ([style,data])=>{
        const face=new FontFace('JournalWE Header','url(data:font/ttf;base64,'+data+')',{weight:'700',style});
        document.fonts.add(await face.load());
      })
    ).catch(error=>console.warn('Police JournalWE : police de secours utilisée',error.message));
  }
  return journalWEHeaderFontsReady;
}
function createJournalWELevelHistogram({$,tacticalFrame,conquestCountryCodes}){
  function drawLevelHistogram(p){
    const c=$('pyramidCanvas'), detailed=Array.isArray(p.histogramDetailed),bands=detailed?p.histogramDetailed:p.histogram;
    const standardRanges=Array.from({length:14},(_,i)=>[i*5+1,i*5+5]);
    const expanded=detailed&&bands.length===21;
    const ranges=expanded?[...standardRanges.slice(0,10),...Array.from({length:9},(_,i)=>[51+i*2,52+i*2]),[69,69],[70,70]]:detailed?[...standardRanges.slice(0,11),...Array.from({length:7},(_,i)=>[56+i*2,57+i*2]),[70,70]]:standardRanges;
    if(!Array.isArray(bands)||bands.length!==ranges.length||bands.some((b,i)=>b.min!==ranges[i][0]||b.max!==ranges[i][1]||!Number.isInteger(b.count)||b.count<0||!Number.isFinite(b.percent))||bands.reduce((n,b)=>n+b.count,0)!==p.total)throw Error('Répartition des niveaux indisponible');
    const movement=p.movements,showMovements=!!movement||p.previewMovements===true;
    const height=showMovements?396:400; // 4 px less on each side of the legend at 2×
    c.width=1920;c.height=height*2;c.dataset.layout='histogram';
    const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);
    const bg=g.createLinearGradient(0,0,960,height);bg.addColorStop(0,'#071c2d');bg.addColorStop(1,'#03101c');
    g.fillStyle=bg;g.fillRect(0,0,960,height);
    g.save();g.beginPath();g.roundRect(5,5,950,height-10,11);g.strokeStyle='#00aaff';g.lineWidth=3;g.shadowColor='#00bfff';g.shadowBlur=15;g.stroke();g.shadowBlur=0;g.strokeStyle='#a5efff';g.lineWidth=1;g.stroke();g.restore();
    const text=(v,x,y,z=15,col='#e1efff',weight='600',align='center',max=900)=>{g.font=weight+' '+z+'px Arial';g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(String(v),x,y,max);};
    const delta=n=>n==null?'—':n>0?'+'+n:n===0?'=':String(n);
    const ink=n=>n>0?'#79f5a7':n<0?'#ff9292':'#a5b4c8';
    const headerZones=[];
    const stats=p.levelStats;
    const showStats=stats&&Number.isFinite(stats.mean)&&Number.isFinite(stats.median);
    if(expanded){
      const headerText=(value,x,y,size,color,align='left',italic=false)=>{
        g.font=(italic?'italic ':'')+'700 '+size+'px "JournalWE Header", "Arial Narrow", Arial';
        g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
        g.fillText(String(value),x,y);
        return g.measureText(String(value)).width;
      };
      const measure=(value,size,italic=false)=>{
        g.font=(italic?'italic ':'')+'700 '+size+'px "JournalWE Header", "Arial Narrow", Arial';
        return g.measureText(String(value)).width;
      };
      const metal=g.createLinearGradient(0,8,0,40);
      metal.addColorStop(0,'#ffffff');metal.addColorStop(.55,'#e4f1ff');metal.addColorStop(1,'#8dc6eb');
      const titleWidth=headerText('RÉPARTITION DES NIVEAUX',22,24,32,metal,'left',true);
      const flagLine=g.createLinearGradient(22,0,22+titleWidth,0);
      flagLine.addColorStop(0,'rgba(28,99,227,0)');flagLine.addColorStop(.26,'#1c63e3');flagLine.addColorStop(.5,'#e9f4ff');flagLine.addColorStop(.74,'#df4351');flagLine.addColorStop(1,'rgba(223,67,81,0)');
      g.fillStyle=flagLine;g.fillRect(22,41,titleWidth,1.5);
      const change=delta(p.delta),deltaWidth=headerText(change,938,24,16,ink(p.delta),'right');
      const right=938-deltaWidth-10;
      const labelWidth=headerText('CITOYENS FRANÇAIS',right,25,19,'#b9d1e4','right');
      headerText(p.total,right-labelWidth-10,23,33,'#70d6ff','right');
      if(showStats){
        const format=(n,decimals)=>n.toFixed(decimals).replace('.',',');
        const metric=(x,label,value,variation,decimals)=>{
          const number=format(value,decimals);
          const rounded=Number.isFinite(variation)?Math.round(Math.abs(variation)*10**decimals)/10**decimals*Math.sign(variation):null;
          const evolution=rounded==null?'—':rounded===0?'=':(rounded>0?'+':'')+format(rounded,decimals);
          const labelWidth=measure(label,11),numberWidth=measure(number,19),evolutionWidth=measure(evolution,11);
          const w=Math.max(142,7+labelWidth+12+numberWidth+7+evolutionWidth+6),y=47;
          g.fillStyle='#153144';g.beginPath();g.roundRect(x,y,w,20,3);g.fill();
          g.fillStyle='#58b9f1';g.fillRect(x,y,2,20);
          headerText(label,x+7,y+10,11,'#adc4d6');
          headerText(evolution,x+w-6,y+10,11,ink(rounded),'right');
          headerText(number,x+w-6-evolutionWidth-7,y+9.5,19,'#f3faff','right');
          headerZones.push({left:x,right:x+w,y:y+10});
          return x+w+8;
        };
        const x=metric(22,'NIVEAU MOYEN',stats.mean,stats.meanDelta,1);
        metric(x,'NIVEAU MÉDIAN',stats.median,stats.medianDelta,Number.isInteger(stats.median)&&(!Number.isFinite(stats.medianDelta)||Number.isInteger(stats.medianDelta))?0:1);
      }
    }else{
      text('RÉPARTITION DES NIVEAUX',22,25,24,'#fff','bold','left');
      const total=p.total+' citoyens français',change=delta(p.delta);
      g.font='600 15px Arial';const dw=g.measureText(change).width;
      text(total,938-dw-10,25,24,'#d7e1ef','600','right');
      text(change,938,25,15,ink(p.delta),'600','right');
      if(showStats){
        const stat=(label,value,variation,y,decimals)=>{
          const format=n=>n.toFixed(decimals).replace('.',',');
          const number=format(value);
          text(label,22,y,13,'#c7d7e9','600','left');
          text(number,150,y,17,'#e1efff','bold','left');
          g.font='bold 17px Arial';const numberWidth=g.measureText(number).width;
          const rounded=Number.isFinite(variation)?Math.round(Math.abs(variation)*10**decimals)/10**decimals*Math.sign(variation):null;
          const evolution=rounded==null?'—':rounded===0?'=':(rounded>0?'+':'')+format(rounded);
          text(evolution,150+numberWidth+9,y,13,ink(rounded),'600','left');
          g.font='600 13px Arial';headerZones.push({left:22,right:150+numberWidth+9+g.measureText(evolution).width,y});
        };
        stat('NIVEAU MOYEN',stats.mean,stats.meanDelta,45,1);
        stat('NIVEAU MÉDIAN',stats.median,stats.medianDelta,62,Number.isInteger(stats.median)&&(!Number.isFinite(stats.medianDelta)||Number.isInteger(stats.medianDelta))?0:1);
      }
    }
    const people=movement?[...movement.arrivals.map(r=>({...r,kind:'arrival',code:r.origin})),...movement.departures.map(r=>({...r,kind:'departure',code:conquestCountryCodes[r.country]})),...movement.inactive.map(r=>({...r,kind:'inactive'}))]:[];
    const peopleShown=people.slice(0,12),nameRows=Math.min(6,peopleShown.length);
    function pictogram(kind,x,y,r,muted=false){
      g.fillStyle=muted?'#536174':kind==='arrival'?'#22965b':kind==='departure'?'#d63240':'#783ab5';
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
      g.strokeStyle=muted?'#a5b4c8':'#fff';g.lineWidth=r*.32;g.lineCap='round';g.lineJoin='round';g.beginPath();
      if(kind==='inactive'){g.moveTo(x-r*.42,y-r*.42);g.lineTo(x+r*.42,y+r*.42);g.moveTo(x+r*.42,y-r*.42);g.lineTo(x-r*.42,y+r*.42);}
      else{const d=kind==='arrival'?1:-1;g.moveTo(x-d*r*.54,y);g.lineTo(x+d*r*.54,y);g.moveTo(x+d*r*.13,y-r*.38);g.lineTo(x+d*r*.54,y);g.lineTo(x+d*r*.13,y+r*.38);}
      g.stroke();
    }
    function progression(x,y,r,muted=false){
      g.beginPath();g.strokeStyle=muted?'#73859a':'#76cfff';g.lineWidth=1.6;g.moveTo(x-r,y+r);g.lineTo(x+r,y-r);g.moveTo(x-r*.15,y-r);g.lineTo(x+r,y-r);g.lineTo(x+r,y+r*.15);g.stroke();
    }
    const movementOverlay=[];
    for(let i=0;i<peopleShown.length;i++){
      const row=peopleShown[i],col=Math.floor(i/6),y=44+(i%6)*14,right=938-col*230;
      const flag=row.kind!=='inactive',label=String(row.username||'');
      g.font='600 12px Arial';const tw=Math.min(190,g.measureText(label).width),flagRoom=flag?24:0;
      headerZones.push({left:right-flagRoom-tw-16,right,y});
      movementOverlay.push(()=>{
        pictogram(row.kind,right-flagRoom-tw-10,y,6);
        text(label,right-flagRoom,y,12,'#e1efff','600','right',190);
        if(flag){
          const bitmap=p.movementFlags?.[row.code];
          if(bitmap)g.drawImage(bitmap,right-18,y-5,18,10);
          else text(row.code?.toUpperCase()||'?',right,y,10,'#c7d7e9','600','right',20);
        }
      });
    }
    if(people.length>12){const label='+'+(people.length-12)+' mouvements',y=44+nameRows*14;movementOverlay.push(()=>text(label,938,y,11,'#c7d7e9','600','right'));g.font='600 11px Arial';headerZones.push({left:938-g.measureText(label).width,right:938,y});}
    const max=Math.max(1,...bands.map(b=>b.count)),raw=max/4;
    const power=10**Math.floor(Math.log10(raw)),step=Math.max(1,Math.ceil([1,2,2.5,5,10].find(v=>v*power>=raw)*power));
    const upper=Math.ceil(max/step)*step, left=22,right=938,bottom=showMovements?280:290;
    const weights=bands.map(b=>!detailed?1:b.min===70?0.92:b.max-b.min===4?1.25:0.9);
    const scale=(right-left)/weights.reduce((sum,w)=>sum+w,0);
    // The grid can pass behind the movements; only a genuine bar/text collision lowers the bar height.
    let top=74,edge=left;
    bands.forEach((b,i)=>{
      const w=weights[i]*scale,fraction=b.count/upper;
      if(fraction>0)for(const zone of headerZones){
        if(edge<zone.right+3&&edge+w>zone.left-3)
          top=Math.max(top,Math.ceil(bottom+(zone.y+27-bottom)/fraction));
      }
      edge+=w;
    });
    for(let n=0;n<=upper;n+=step){
      const y=bottom-(bottom-top)*n/upper;
      g.strokeStyle=n===0?'#6caccf':'#24485e';g.lineWidth=1;g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();
    }
    const colors=['#315caa','#346cb0','#248aa9','#299aa3','#258a73','#4a9765','#71a34a','#91a23b','#b6ad31','#dca72d','#e38d27','#d65a24','#c33930','#8e1526'];
    const highColors=expanded?['#e39b2c','#e38d27','#da7629','#d86a29','#d65a24','#d94c2e','#d04927','#c33930','#ae2931','#8e1526']:['#da7629','#d66a28','#d65a24','#d04927','#c33930','#ae2931','#8e1526'];
    const highStart=expanded?10:11;
    let cursor=left;
    bands.forEach((b,i)=>{
      const width=weights[i]*scale,x=cursor+width/2,h=(bottom-top)*b.count/upper;
      cursor+=width;
      const narrow=detailed&&b.max-b.min<4,champion=detailed&&b.min===70;
      const barWidth=width*(champion ? .50 : narrow ? .68 : .76)+2,size=narrow?13:14; // 2 additional px less gap on the 2× PNG
      const barColor=champion?'#a238ff':detailed&&i>=highStart?highColors[i-highStart]:colors[i];
      g.fillStyle=barColor;
      if(h>0){g.beginPath();g.roundRect(x-barWidth/2,bottom-h,barWidth,h,Math.min(3,h/2));g.fill();}
      else g.fillRect(x-barWidth/2,bottom-2,barWidth,2);
      text(b.count,x,bottom-h-11,narrow?14:16,'#fff','bold','center',width-3);
      if(champion)text('★70',x,bottom+11.5,size,barColor,'bold','center',width-3);
      else if(b.min===b.max)text(String(b.min),x,bottom+11.5,size,barColor,'bold','center',width-3);
      else{
        const separator=expanded&&b.min>=51?'·':'-';
        const parts=[[String(b.min),'bold'],[separator,'normal'],[String(b.max),'bold']];
        const widths=parts.map(([v,weight])=>{g.font=weight+' '+size+'px Arial';return v==='·'?3:g.measureText(v).width;});
        const totalWidth=widths.reduce((sum,w)=>sum+w,0),ratio=Math.min(1,(width-3)/totalWidth);
        let start=x-totalWidth*ratio/2;
        parts.forEach(([v,weight],j)=>{const w=widths[j]*ratio;text(v,start+w/2,bottom+11.5,v==='·'?size+1:size,barColor,weight,'center',w);start+=w;});
      }
      const percent=b.percent.toFixed(1).replace('.',',');
      if(expanded){
        const numberSize=12,symbolSize=numberSize-1; // Match the narrow level columns; symbol remains 2 px smaller on the 2× PNG
        g.font='600 '+numberSize+'px Arial';const numberWidth=g.measureText(percent).width;
        g.font='600 '+symbolSize+'px Arial';const symbolWidth=g.measureText('%').width;
        const ratio=Math.min(1,(width-3)/(numberWidth+symbolWidth));
        const first=numberWidth*ratio,second=symbolWidth*ratio;
        text(percent,x-second/2,bottom+30,numberSize,'#c7d7e9','600','center',first);
        text('%',x+first/2,bottom+30,symbolSize,'#c7d7e9','600','center',second);
      }else text(percent+'%',x,bottom+30,size-1,'#c7d7e9','600','center',width-3);
      text(delta(b.delta),x,bottom+49,size,ink(b.delta),'bold','center',width-3);
      if(showMovements){
        const y=bottom+66,progressed=movement?(b.progressed??'—'):'—',inactive=movement?(b.inactive??'—'):'—';
        progression(x-width*.25,y,3,progressed===0);text(progressed,x-width*.09,y,10,progressed===0?'#8999ab':'#76cfff','bold','center',width*.30);
        pictogram('inactive',x+width*.12,y,5,inactive===0);text(inactive,x+width*.34,y,10,inactive===0?'#8999ab':'#dfbaff','bold','center',width*.27);
      }
    });
    // Paint the movement list above the grid and bars. A dark halo keeps the text legible on a grid line.
    g.save();g.shadowColor='#03101c';g.shadowBlur=4;
    movementOverlay.forEach(draw=>draw());g.restore();
    if(showMovements){
      const legend=[['progress','Passage à la tranche supérieure'],['inactive','Devenu inactif (7j)'],['arrival','Naturalisation'],['departure','Départ']];
      const gap=10,iconSpace=16;
      g.font='normal 11px Arial';
      const widths=legend.map(([,label])=>g.measureText(label).width+iconSpace);
      const start=938-widths.reduce((sum,w)=>sum+w,0)-gap*(legend.length-1);
      let lx=start;
      legend.forEach(([kind,label],i)=>{
        if(kind==='progress')progression(lx+6,374,4);else pictogram(kind,lx+6,374,6);
        text(label,lx+iconSpace,374,11,'#c7d7e9','normal','left');
        lx+=widths[i]+gap;
      });
      let noteStart=22;
      if(expanded&&showStats){
        const definition='Médian : niveau qui sépare les joueurs en deux moitiés';
        text(definition,22,374,11,'#c7d7e9','normal','left',Math.max(1,start-34));
        noteStart+=Math.min(g.measureText(definition).width,start-34)+12;
      }
      if(movement?.unresolved){
        const note=movement.unresolved+' disparition(s) non expliquée(s)',available=start-noteStart-10;
        if(available>=100)text(note,noteStart,374,10,'#a5b4c8','600','left',available);
        else text(note,22,386,10,'#a5b4c8','600','left',Math.max(1,start-34));
      }
    }else if(expanded&&showStats){
      text('Médian : niveau qui sépare les joueurs en deux moitiés',22,374,11,'#c7d7e9','normal','left');
    }
    c.hidden=false;
  }
  async function drawPyramidWithMovements(p){
    if(p?.histogramDetailed?.length===21)await prepareJournalWEHeaderFonts();
    const moves=p?.movements;
    if(!moves)return drawPyramid(p);
    const codes=[...new Set([...moves.arrivals.map(r=>r.origin),...moves.departures.map(r=>conquestCountryCodes[r.country])].filter(code=>/^[a-z]{2}$/.test(code||'')))];
    const movementFlags={};
    await Promise.all(codes.map(async code=>{try{const r=await fetch('https://flagcdn.com/w40/'+code+'.png',{signal:AbortSignal.timeout(3500)});if(r.ok)movementFlags[code]=await createImageBitmap(await r.blob());}catch{}}));
    try{return drawPyramid({...p,movementFlags});}finally{Object.values(movementFlags).forEach(b=>b.close());}
  }
  function drawPyramid(p){
    if(p?.histogramDetailed||p?.histogram)return drawLevelHistogram(p);
    const c=$('pyramidCanvas');c.width=1440;c.height=1200;c.dataset.layout='legacy';const g=c.getContext('2d');
    if(!p||!Array.isArray(p.bands)||p.bands.length!==8||p.bands.some(b=>!Number.isFinite(b.count)||!Number.isFinite(b.percent)))throw Error('Pyramide indisponible');
    tacticalFrame(g);
    const text=(t,x,y,size,color,weight='600')=>{g.font=weight+' '+size+'px Arial';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
    const delta=n=>n==null?'—':n>0?'+'+n:n===0?'=':String(n);
    const color=n=>n>0?'#79f5a7':n<0?'#ff9292':'#d3dfeb';
    text('PYRAMIDE DES NIVEAUX',180,21,14,'#ffffff','italic bold');
    const totalLabel=p.total+' citoyens français',totalDelta=delta(p.delta);
    g.font='600 10px Arial';const tw=g.measureText(totalLabel).width;
    g.font='600 8px Arial';const dw=g.measureText(totalDelta).width;
    const left=180-(tw+4+dw)/2;
    text(totalLabel,left+tw/2,36,10,'#d7e1ef');
    text(totalDelta,left+tw+4+dw/2,36,8,p.delta>0?'#64db91':p.delta<0?'#ff8080':'#a5b4c8');
    const max=Math.max(1,...p.bands.map(b=>b.count)),colors=['#8e1526','#c33930','#d65a24','#dca72d','#91a23b','#258a73','#248aa9','#315caa'];
    [...p.bands].reverse().forEach((b,i)=>{
      const y=53+i*30,w=b.count===0?4:Math.max(6,320*b.count/max);
      g.fillStyle=colors[i];g.beginPath();g.roundRect(180-w/2,y,w,26,Math.min(3,w/2));g.fill();
      const narrow=w<80, ink=narrow?'#e1efff':'#111111';
      text(b.min===b.max?'★ '+b.min:b.min+'-'+b.max,180,y+7,9,'#ffffff');
      const parts=b.count===0?[['   0',9,ink]]:[['   '+b.count,9,ink],[delta(b.delta),7,color(b.delta)],[b.percent.toFixed(1).replace('.',',')+'%',9,ink]];
      const widths=parts.map(([t,z])=>{g.font='600 '+z+'px Arial';return g.measureText(t).width});let x=180-(widths.reduce((a,b)=>a+b,0)+(parts.length>1?10:0))/2;
      g.save();g.translate(x,y+15);g.scale(.5,.5);g.fillStyle=ink;g.beginPath();g.arc(6,2.8,2.8,0,Math.PI*2);g.fill();g.fill(new Path2D('M3.3 6 Q6 4.5 8.7 6 L12 9.5 L10 11 L8.5 9.5 L10 15 L6.8 15 L6 11.5 L5.2 15 L2 15 L3.5 9.5 L2 11 L0 9.5 Z'));g.restore();
      parts.forEach(([t,z,col],j)=>{
        if(j===1){
          g.fillStyle='#061522';g.beginPath();g.roundRect(x-2,y+13.5,widths[j]+4,11,2);g.fill();
        }
        text(t,x+widths[j]/2,y+19,z,col);x+=widths[j]+5;
      });
    });
    c.hidden=false;
  }
  return {drawPyramid,drawPyramidWithMovements};
}
