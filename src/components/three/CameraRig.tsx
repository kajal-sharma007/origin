import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from "three";
import { motion, smooth, unit } from "@/lib/motion";

type Point = [number, number, number];

function track(points: Point[]) {
  return new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)), false, "centripetal");
}

const locations = track([
  [-.43, .26, 7.72], [-.25, .42, 7.96], [.19, .77, 8.05],
  [.36, .85, 7.82], [.29, .64, 7.70], [.08, .66, 7.36],
  [-.17, .96, 7.72], [-.13, 1.24, 8.05], [.26, 1.83, 9.00], [.38, 2.30, 9.65],
]);
const pourDolly = track([
  [-.60, 1.70, 8.63], [-.32, 2.39, 8.38], [.10, 2.88, 8.32],
  [.18, 2.91, 8.42], [.52, 2.67, 8.75], [.68, 2.54, 9.22],
]);
const pourAim = track([
  [-.02, .42, 0], [.055, .43, 0], [.13, .454, .04], [.09, .47, .07],
]);
const up = new Vector3(0, 1, 0);

export function CameraRig({ compact }: { compact: boolean }) {
  const cache = useMemo(() => ({ eye: new Vector3(), aim: new Vector3(), next: new Vector3(), basis: new Matrix4(), rotation: new Quaternion() }), []);

  useFrame(({ camera }, dt) => {
    const { eye, aim, next, basis, rotation } = cache;
    const stage = motion.stage;
    const local = unit(motion.local);
    if (stage === 7 && motion.inspecting) {
      eye.set(0, .11, 8.18);
      aim.set(0, .07, 0);
    } else if (stage === 5 || stage === 7) {
      const progression = stage === 5 ? .29*smooth(.045,.32,local)+.34*smooth(.25,.70,local)+.37*smooth(.74,1,local) : 1;
      pourDolly.getPointAt(progression, eye);
      pourAim.getPointAt(progression, aim);
      if (stage === 5 && local < .24) {
        locations.getPointAt(.825 + local * .07, next);
        eye.lerp(next, 1 - smooth(0, .24, local));
      }
      if (compact) eye.set(eye.x * .52, eye.y + .91, eye.z + .56);
    } else {
      locations.getPointAt(unit((stage + local) / 6.02), eye);
      aim.set(.08 + eye.x * .17, .18 + eye.y * .13, 0);
    }
    if (!compact) eye.set(eye.x + motion.x * .064, eye.y + motion.y * .047, eye.z);
    basis.lookAt(eye, aim, up);
    rotation.setFromRotationMatrix(basis);
    const speed = 1 - Math.exp(-Math.min(dt, .1) * 11);
    if (camera instanceof PerspectiveCamera) {
      const lens = stage === 5 ? 43 - 3*smooth(.15,.39,local) + 4*smooth(.73,1,local) : 42;
      if (Math.abs(camera.fov-lens) > .035) {
        camera.fov += (lens-camera.fov)*speed;
        camera.updateProjectionMatrix();
      }
    }
    camera.position.lerp(eye, speed);
    camera.quaternion.slerp(rotation, speed);
    camera.updateMatrixWorld();
  }, -24);
  return null;
}
