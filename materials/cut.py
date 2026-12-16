"""Re-cut the supplied sound references. All run-time data lives in this directory."""
from pathlib import Path
import subprocess
import sys
here=Path(__file__).resolve().parent
if len(sys.argv)!=2:raise SystemExit('Usage: python3 materials/cut.py <local recordings directory>')
source=Path(sys.argv[1])
def encode(name,prefix,filters,channels=1,rate=112):
    src=next(source.glob(prefix+'*.mp4'))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(src),'-filter_complex',filters,'-map','[cut]','-vn','-map_metadata','-1','-ar','44100','-ac',str(channels),'-c:a','libmp3lame','-b:a',str(rate)+'k',str(here/(name+'.mp3'))],check=True)
# Use the last discreet chuckle as a splice and cross-fade on a low-energy inhalation.
norm='highpass=f=64,volume=-4dB,alimiter=limit=0.74:level=false:latency=true'
encode('chuckle','奶龙','[0:a]atrim=0:2.77,asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st=2.62:d=0.15,'+norm+'[cut]')
encode('bellow','奶龙','[0:a]asplit=2[l][r];[l]atrim=0:2.59,asetpts=PTS-STARTPTS[f];[r]atrim=0.39:2.91,asetpts=PTS-STARTPTS[g];[f][g]acrossfade=d=0.11:c1=qsin:c2=qsin,afade=t=in:d=0.012,afade=t=out:st=4.82:d=0.18,'+norm+'[cut]')
encode('amaterasu','天照','[0:a]atrim=4.14:6.16,asetpts=PTS-STARTPTS,afade=t=in:d=0.024,afade=t=out:st=1.68:d=0.34,'+norm+'[cut]')
encode('tempest','猪龙鱼','[0:a]atrim=0:103.26,asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=102.91:d=0.35,highpass=f=35[cut]',2,144)
for p in sorted(here.glob('*.mp3')):
    out=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(p),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    print(p.name,p.stat().st_size,[x.strip() for x in out.split('Summary:')[-1].splitlines() if 'I:' in x or 'Peak:' in x])
