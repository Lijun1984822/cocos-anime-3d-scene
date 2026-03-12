import { _decorator, Component, Node, Vec3, math } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('CameraFollow')
export class CameraFollow extends Component {

    @property
    smoothSpeed: number = 5;

    @property
    offset: Vec3 = new Vec3(0, 10, 18);

    public target: Node | null = null;

    private _desiredPos: Vec3 = new Vec3();

    update(dt: number) {
        if (!this.target) return;

        const targetPos = this.target.worldPosition;

        // Desired camera position = target + offset
        Vec3.add(this._desiredPos, targetPos, this.offset);

        // Smooth follow
        const currentPos = this.node.position.clone();
        const t = Math.min(1, this.smoothSpeed * dt);
        Vec3.lerp(currentPos, currentPos, this._desiredPos, t);

        this.node.setPosition(currentPos);

        // Look at target (slightly above character center)
        const lookTarget = new Vec3(targetPos.x, targetPos.y + 1.5, targetPos.z);
        this.node.lookAt(lookTarget);
    }
}
