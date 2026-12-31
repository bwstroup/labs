"""Makes the Engine Room scene from sheets/playground-energy-scene.jpg: trims to 16:9 and rounds off a hill that came back with a sharp point. Run: python3 scenes5.py"""
import os, cv2, numpy as np
H = os.path.dirname(os.path.abspath(__file__))
im = cv2.imread(H + '/sheets/playground-energy-scene.jpg').astype(np.float32); Y, X = np.mgrid[:1024, :1024].astype(np.float32)
# everything left of and above this curve is sky; the point sat at (637, 350)
top = np.interp(X[0], [612, 655, 672, 700, 735, 775, 800], [470, 432, 404, 382, 368, 360, 352])
sky = im[300:345, 600:800].mean((0, 1)); grad = im[330:345, 560:630].mean((0, 1))
box = (X > 628) & (X < 800) & (Y > 340) & (Y < 436)
m = cv2.GaussianBlur((box & (Y < top[None])).astype(np.float32), (0, 0), 1.0)[..., None]
hsv = cv2.cvtColor(im.clip(0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV); green = cv2.GaussianBlur(cv2.dilate(((hsv[..., 0] > 28) & (hsv[..., 0] < 75) & (hsv[..., 1] > 60)).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 1.2)[..., None]
t = np.clip((Y - 330) / 110, 0, 1)[..., None]; fill = im[345:350, 590:625].mean((0, 1)) * (1 - t) + im[425:432, 590:625].mean((0, 1)) * t
im = fill * m * green + im * (1 - m * green)
cv2.imwrite(H + '/../../art/energy.jpg', cv2.resize(im[226:802].clip(0, 255).astype(np.uint8), (1312, 738), interpolation=cv2.INTER_LANCZOS4), [cv2.IMWRITE_JPEG_QUALITY, 88])
