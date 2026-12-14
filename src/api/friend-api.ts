import { AccessKeyManager } from '../access-key-manager';
import { ResolvedPushPlusConfig } from '../config';
import { HttpRequester } from '../http';
import { FriendBlacklistItem, FriendItem, FriendQrCode, PageQuery, PageResult } from '../models';
import { OpenAbstractApi } from './open-base';

/**
 * 开放接口 - 好友功能（文档「十二. 好友功能接口」）。
 */
export class FriendApi extends OpenAbstractApi {
  constructor(config: ResolvedPushPlusConfig, http: HttpRequester, mgr: AccessKeyManager) {
    super(config, http, mgr);
  }

  /** 1. 获取个人二维码。 */
  getQrCode(options: {
    appId?: string;
    content?: string;
    second?: number;
    scanCount?: number;
  }): Promise<FriendQrCode> {
    const p: Record<string, unknown> = {};
    if (options.appId != null) p.appId = options.appId;
    if (options.content != null) p.content = options.content;
    if (options.second != null) p.second = options.second;
    if (options.scanCount != null) p.scanCount = options.scanCount;
    return this.executeOpen<FriendQrCode>('GET', this.appendQuery('/api/open/friend/getQrCode', p));
  }

  /** 2. 获取好友列表。 */
  list(query?: PageQuery): Promise<PageResult<FriendItem>> {
    return this.executeOpen<PageResult<FriendItem>>('POST', '/api/open/friend/list', query ?? {});
  }

  /**
   * 3. 删除好友。
   *
   * @param friendId 好友 id（好友列表中的 friendId 字段）
   * @param appId 微信服务号 appId（好友列表同一条记录的 appId 字段）；好友在自定义服务号下时必须传，
   *   不传时按 pushplus 默认服务号查找好友关系
   */
  async delete(friendId: number, appId?: string): Promise<void> {
    await this.executeOpen<unknown>(
      'GET',
      this.appendQuery('/api/open/friend/deleteFriend', { friendId, appId }),
    );
  }

  /** 4. 修改好友备注。 */
  async editRemark(id: number, remark: string): Promise<void> {
    await this.executeOpen<unknown>('POST', '/api/open/friend/editRemark', { id, remark });
  }

  /**
   * 5. 将好友加入黑名单。
   *
   * 传了 appId 只解除双方在该微信服务号下的好友关系，对方无法再通过该服务号添加你，其他服务号下的好友关系不受影响；
   * 不传 appId 时拉黑该好友在所有服务号下的关系。不能将自己加入黑名单，仅可将已有好友加入黑名单。
   *
   * @param friendId 好友 id（好友列表中的 friendId 字段）
   * @param appId 微信服务号 appId（好友列表同一条记录的 appId 字段，为空时传空字符串）
   */
  async addBlacklist(friendId: number, appId?: string): Promise<void> {
    await this.executeOpen<unknown>(
      'POST',
      this.appendQuery('/api/open/friend/addBlacklist', { friendId, appId }),
    );
  }

  /** 6. 好友黑名单列表。按微信服务号区分，同一好友在多个服务号下被拉黑时会有多条记录。 */
  blacklistList(query?: PageQuery): Promise<PageResult<FriendBlacklistItem>> {
    return this.executeOpen<PageResult<FriendBlacklistItem>>(
      'POST',
      '/api/open/friend/blacklistList',
      query ?? {},
    );
  }

  /**
   * 7. 解除好友黑名单。
   *
   * 只解除该记录对应微信服务号下的拉黑。解除后不会自动恢复好友关系，需重新扫码添加。
   *
   * @param id 黑名单记录 ID（黑名单列表中的 id 字段）
   */
  async removeBlacklist(id: number): Promise<void> {
    await this.executeOpen<unknown>(
      'POST',
      this.appendQuery('/api/open/friend/removeBlacklist', { id }),
    );
  }
}
