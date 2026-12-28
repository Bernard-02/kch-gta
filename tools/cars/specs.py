"""車款清單：順序 = 圖集裡的格子，不要改，新的加在後面。每一款的設計在 models/<車款>.py 的 spec()。"""
import importlib
import os
HERE = os.path.dirname(os.path.abspath(__file__))
ORDER = ['hatch', 'sedan', 'pickup', 'besar', 'mini', 'kecil', 'suv', 'mpv', 'lama', 'van', 'lorry', 'bus']
SAME = {'vanp': 'van'}      # 同一款車的另一種塗裝：車頭、車燈的貼圖跟原來那款共用一格
SPECS = {n: importlib.import_module('models.' + n).spec for n in [*ORDER, *SAME] if os.path.exists(os.path.join(HERE, 'models', n + '.py'))}


def bodies(s):
    """一台車的每一段車身（大部分只有一段）"""
    return [{**s, **b} for b in s['bodies']] if 'bodies' in s else [s]
