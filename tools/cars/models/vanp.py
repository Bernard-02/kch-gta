from models.van import spec as van


def spec(): return van(True) | dict(label='載客廂型車')      # 黃頂白身的載客車：跟廂型車同一個車身，後半是整排的窗
